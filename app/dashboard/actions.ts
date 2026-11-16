"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { getGithubRepo, parseGithubRepo } from "@/lib/github"

export type FormState = { error: string } | null

// title and theme are required; the author is never read from the form (database default: auth.uid())
function readPortfolio(formData: FormData) {
    const title = String(formData.get("title") ?? "").trim()
    const description = String(formData.get("description") ?? "").trim()
    const theme_id = String(formData.get("theme_id") ?? "")
    if (!title || title.length > 100 || description.length > 500 || !theme_id) return null
    return { title, description: description || null, theme_id }
}

// optional public repository: "owner/repo" or a GitHub URL, checked with the GitHub API
async function readGithubRepo(formData: FormData): Promise<{ value: string | null } | { error: string }> {
    const input = String(formData.get("github_repo") ?? "").trim()
    if (!input) return { value: null }

    const fullName = parseGithubRepo(input)
    if (!fullName) return { error: "Enter the repository as owner/repository or as a github.com link." }

    const result = await getGithubRepo(fullName, true)
    if (result.status === "ok") return { value: result.repo.fullName }   // GitHub's own case
    if (result.status === "not_found") return { error: `The repository ${fullName} does not exist or is private.` }
    // GitHub unavailable or rate limited: the format is valid, the portfolio page shows the repository later
    return { value: fullName }
}

export async function createPortfolio(_state: FormState, formData: FormData): Promise<FormState> {
    const portfolio = readPortfolio(formData)
    if (!portfolio) return { error: "Give your portfolio a title (100 characters max) and a theme." }
    const githubRepo = await readGithubRepo(formData)
    if ("error" in githubRepo) return githubRepo

    const supabase = await createClient()
    const { data, error } = await supabase.from("portfolios").insert({ ...portfolio, github_repo: githubRepo.value }).select("user_id").single()
    if (error) return { error: "The portfolio could not be created. Please sign in again and retry." }

    // ISR pages that list portfolios: the home page and the author's profile
    revalidatePath("/")
    revalidatePath(`/users/${data.user_id}`)
    redirect("/dashboard")
}

// id is bound on the server (updatePortfolio.bind(null, id)); RLS updates the row only for its author
export async function updatePortfolio(id: string, _state: FormState, formData: FormData): Promise<FormState> {
    const portfolio = readPortfolio(formData)
    if (!portfolio) return { error: "Give your portfolio a title (100 characters max) and a theme." }
    const githubRepo = await readGithubRepo(formData)
    if ("error" in githubRepo) return githubRepo

    const supabase = await createClient()
    const { data, error } = await supabase.from("portfolios").update({ ...portfolio, github_repo: githubRepo.value }).eq("id", id).select("user_id").maybeSingle()
    if (error || !data) return { error: "The portfolio could not be saved. Please sign in again and retry." }

    revalidatePath("/")
    revalidatePath(`/portfolios/${id}`)
    revalidatePath(`/users/${data.user_id}`)
    redirect("/dashboard")
}

// id is bound on the server (deletePortfolio.bind(null, id)); RLS deletes the row only for its author
export async function deletePortfolio(id: string): Promise<FormState> {
    const supabase = await createClient()
    const { data, error } = await supabase.from("portfolios").delete().eq("id", id).select("user_id").maybeSingle()
    if (error || !data) return { error: "The portfolio could not be deleted. Please sign in again and retry." }

    revalidatePath("/")
    revalidatePath(`/portfolios/${id}`)
    revalidatePath(`/users/${data.user_id}`)
    redirect("/dashboard")
}
