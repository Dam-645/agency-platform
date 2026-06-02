import { APP_NAME } from "@/lib/constants";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <div className="hidden flex-1 flex-col justify-between bg-gradient-to-br from-violet-950 via-zinc-900 to-zinc-950 p-12 text-white lg:flex">
        <div>
          <div className="mb-8 flex h-12 w-12 items-center justify-center rounded-xl bg-violet-600 text-lg font-bold">
            AT
          </div>
          <h1 className="max-w-md text-4xl font-bold leading-tight">
            Управляйте студией как отлаженным сценарием.
          </h1>
          <p className="mt-4 max-w-md text-lg text-zinc-400">
            Назначайте задачи, принимайте отчёты, одобряйте выплаты и держите
            все сборки Make.com в одном месте.
          </p>
        </div>
        <p className="text-sm text-zinc-500">
          Задачи · Отчёты · Выплаты · Аналитика
        </p>
      </div>

      <div className="flex flex-1 flex-col justify-center bg-zinc-50 px-6 py-12 dark:bg-zinc-950 lg:px-16">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-violet-600 text-sm font-bold text-white">
              AT
            </div>
            <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">
              {APP_NAME}
            </h2>
          </div>
          {children}
        </div>
        <footer className="mx-auto mt-12 w-full max-w-md text-center text-sm text-zinc-500">
          © {new Date().getFullYear()} {APP_NAME} —{" "}
          <a
            href={
              process.env.NEXT_PUBLIC_AGENCY_WEBSITE_URL ??
              "https://agency-tetips.ru"
            }
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-violet-600 hover:underline dark:text-violet-400"
          >
            Официальный сайт
          </a>
        </footer>
      </div>
    </div>
  );
}
