import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "I nostri momenti",
  description: "La nostra galleria",
};

export default function RootLayout ({ children }: { children: React.ReactNode}) {
  return(
    <html lang="it">
      <body>
        {children}
      </body>
    </html>
  );
}
