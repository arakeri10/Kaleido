// Link to the GitHub account, and whether this account is proven or only typed by the user.
// verified = the username is the login GitHub gave at sign-in (profiles.github_login).
export default function GithubIdentity({ username, verified }: { username: string; verified: boolean }) {
    return (
        <p className="flex flex-wrap items-baseline gap-x-2 text-sm text-muted">
            <a href={`https://github.com/${username}`} target="_blank" rel="noopener noreferrer"
               className="transition-colors duration-200 hover:text-accent motion-reduce:transition-none">
                @{username} on GitHub ↗
            </a>
            {verified ? (
                <span className="text-accent">✓ Verified with GitHub sign-in</span>
            ) : (
                <span title="This username was typed by the user: Kaleido has not checked that this GitHub account is theirs.">
                    · Username not verified
                </span>
            )}
        </p>
    )
}
