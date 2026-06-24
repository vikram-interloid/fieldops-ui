import { ReactNode } from "react";

type PageContainerProps = Readonly<{
  children: React.ReactNode;
}>;

export function PageContainer({
  children,
}: PageContainerProps) {
  return (
    <div className="w-full px-6 py-6">
      {children}
    </div>
  )
}
