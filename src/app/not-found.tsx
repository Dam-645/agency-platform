import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 px-4 dark:bg-zinc-950">
      <h1 className="text-6xl font-bold text-violet-600">404</h1>
      <p className="mt-4 text-lg text-zinc-600 dark:text-zinc-400">
        Страница не найдена
      </p>
      <Link
        href="/login"
        className="mt-8 inline-flex h-10 items-center justify-center rounded-lg bg-violet-600 px-4 text-sm font-medium text-white hover:bg-violet-500"
      >
        На главную
      </Link>
    </div>
  );
}
