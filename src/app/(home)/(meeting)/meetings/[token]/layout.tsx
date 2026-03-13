
export default function first({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
    return (
      <main>
        {children}
      </main>
    );
}