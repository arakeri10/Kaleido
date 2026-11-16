"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"
import {
    MAX_FEATURED_REPOS,
    getGithubRepo,
    getGithubUser,
    getRepoRelation,
    parseGithubRepo,
    parseGithubUsername,
} from "@/lib/github"

// value: what the user typed, given back to the form after an error
export type ProfileFormState = { error: string; value?: string } | { success: string } | null

// the signed-in user, read from the session cookies; RLS checks it again in the database
async function getSession() {
    const supabase = await createClient()
    const { data } = await supabase.auth.getClaims()
    return { supabase, userId: data?.claims.sub ?? null }
}

function revalidateProfile(userId: string) {
    revalidatePath(`/users/${userId}`)   // ISR page of the public profile
    revalidatePath("/dashboard/profile")
    revalidatePath("/dashboard")         // GitHub card
}

// GitHub username, optional for everyone (email, Discord or GitHub sign-in)
export async function updateGithubUsername(_state: ProfileFormState, formData: FormData): Promise<ProfileFormState> {
    const input = String(formData.get("github_username") ?? "").trim()

    let username: string | null = null   // empty field: remove the username
    if (input) {
        const parsed = parseGithubUsername(input)
        if (!parsed) return { error: "A GitHub username has 1 to 39 letters, digits or hyphens.", value: input }

        const result = await getGithubUser(parsed, true)
        if (result.status === "not_found") return { error: `There is no GitHub account called ${parsed}.`, value: input }
        // GitHub unavailable: the format is valid, keep it as typed
        username = result.status === "ok" ? result.login : parsed
    }

    const { supabase, userId } = await getSession()
    if (!userId) return { error: "Your session has expired. Please sign in again.", value: input }

    // RLS: only one's own profile; column privileges: github_login cannot be written here
    const { data, error } = await supabase
        .from("profiles")
        .update({ github_username: username })
        .eq("id", userId)
        .select("id")
        .maybeSingle()
    if (error || !data) return { error: "Your GitHub username could not be saved. Please try again.", value: input }

    revalidateProfile(userId)
    return {
        success: username
            ? `Saved. You can now feature your repositories from the list below.`
            : "Removed. Your GitHub username is no longer shown on your profile.",
    }
}

// checks shared by the two ways of featuring a repository (typed, or picked in the list)
async function insertFeaturedRepo(fullName: string): Promise<{ error: string } | { repo: string; userId: string }> {
    const { supabase, userId } = await getSession()
    if (!userId) return { error: "Your session has expired. Please sign in again." }

    const { count } = await supabase
        .from("featured_repos")
        .select("id", { count: "exact", head: true })
        .eq("user_id", userId)
    if ((count ?? 0) >= MAX_FEATURED_REPOS) {
        return { error: `You can feature up to ${MAX_FEATURED_REPOS} repositories. Remove one first.` }
    }

    const result = await getGithubRepo(fullName, true)
    if (result.status === "not_found") return { error: `The repository ${fullName} does not exist or is private.` }
    const repo = result.status === "ok" ? result.repo.fullName : fullName   // GitHub's own case when known

    // user_id comes from the database default (auth.uid()), never from the form
    const { error } = await supabase.from("featured_repos").insert({ repo })
    if (error) {
        if (error.code === "23505") return { error: `${repo} is already featured on your profile.` }
        return { error: "The repository could not be added. Please try again." }
    }

    revalidateProfile(userId)
    return { repo, userId }
}

// any public repository, typed as owner/repo or as a link: yours, a teammate's, an organization's
export async function addFeaturedRepo(_state: ProfileFormState, formData: FormData): Promise<ProfileFormState> {
    const input = String(formData.get("repo") ?? "").trim()
    const fullName = parseGithubRepo(input)
    if (!fullName) return { error: "Enter the repository as owner/repository or as a github.com link.", value: input }

    const inserted = await insertFeaturedRepo(fullName)
    if ("error" in inserted) return { error: inserted.error, value: input }

    // feedback only: a repository GitHub does not link to the user is still added
    const supabase = await createClient()
    const { data: profile } = await supabase.from("profiles").select("github_username").eq("id", inserted.userId).maybeSingle()
    const relation = await getRepoRelation(inserted.repo, profile?.github_username ?? null)

    switch (relation.kind) {
        case "owner":
            return { success: `Featured ${inserted.repo}: it belongs to @${profile?.github_username}.` }
        case "contributor":
            return { success: `Featured ${inserted.repo}: GitHub lists ${relation.commits} commit${relation.commits === 1 ? "" : "s"} by @${profile?.github_username}.` }
        case "unknown":
            return { success: `Featured ${inserted.repo}. Your contribution could not be checked right now.` }
        case "declared":
            return {
                success: profile?.github_username
                    ? `Featured ${inserted.repo}. GitHub does not list @${profile.github_username} among its contributors, so no badge is shown.`
                    : `Featured ${inserted.repo}. Add your GitHub username to show your contribution.`,
            }
    }
}

// one of the user's own repositories, picked in the list (repo bound on the server).
// A bound value travels through the browser and can be changed: it is checked like a typed one.
export async function featureOwnRepo(repo: string) {
    const fullName = parseGithubRepo(repo)
    if (fullName) await insertFeaturedRepo(fullName)
}

// id is bound on the server (removeFeaturedRepo.bind(null, id)); RLS deletes the row only for its owner
export async function removeFeaturedRepo(id: number) {
    const { supabase, userId } = await getSession()
    if (!userId) return

    await supabase.from("featured_repos").delete().eq("id", id)
    revalidateProfile(userId)
}
