import { Poppins, Inter } from "next/font/google";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-heading",
  subsets: ["latin"],
  weight: ["600", "700"],
});

const inter = Inter({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata = {
  title: "SKolar — SK Sta. Lucia Scholarship Program",
  description:
    "Apply for the SK Sta. Lucia scholarship online, track your application status, and receive stipend payouts through GCash or Maya.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${poppins.variable} ${inter.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
