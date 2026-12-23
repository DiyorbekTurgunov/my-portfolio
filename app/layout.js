export const metadata = {
    title: "My Portfolio",
    description: "My personal portfolio",
};

export default function RootLayout({ children }) {
    return (
        <html lang="uz">
        <body>{children}</body>
        </html>
    );
}