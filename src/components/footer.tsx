import { APP_NAME } from "@/lib/constants";

export function Footer() {
  const websiteUrl =
    process.env.NEXT_PUBLIC_AGENCY_WEBSITE_URL ?? "https://agency-tetips.ru";

  return (
    <footer className="mt-auto border-t border-zinc-200 px-6 py-4 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
      © {new Date().getFullYear()} {APP_NAME} —{" "}
      <a
        href={websiteUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="text-violet-600 hover:underline dark:text-violet-400"
      >
        Официальный сайт
      </a>
    </footer>
  );
}
