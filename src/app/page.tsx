import Link from 'next/link';

export default function RootRedirectPage() {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="refresh" content="0;url=/ar/" />
        <title>قبس وحجر | Qabas &amp; Hajar</title>
        <script
          dangerouslySetInnerHTML={{
            __html: "window.location.replace('/ar/');",
          }}
        />
      </head>
      <body className="flex min-h-svh items-center justify-center bg-[#F6F5F2] p-6 text-[#191918]">
        <main className="max-w-md space-y-4 text-center">
          <h1 className="text-2xl font-semibold">قبس وحجر | Qabas &amp; Hajar</h1>
          <p className="text-sm text-[#5A5854]">
            جاري التوجيه إلى النسخة العربية الافتراضية... Redirecting to Arabic showroom.
          </p>
          <div className="flex items-center justify-center gap-4">
            <Link
              href="/ar/"
              className="inline-flex min-h-[44px] items-center justify-center bg-[#7D5A2B] px-5 py-2.5 text-sm font-medium text-white"
            >
              العربية
            </Link>
            <Link
              href="/en/"
              className="inline-flex min-h-[44px] items-center justify-center border border-[#DDD9D0] bg-white px-5 py-2.5 text-sm font-medium text-[#191918]"
            >
              English
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}
