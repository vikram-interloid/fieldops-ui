import type { ReactNode } from "react";

type PageContainerProps = Readonly<{
  children: ReactNode;
}>;

export function PageContainer({
  children,
}: PageContainerProps) {
  return (
    <div className="w-full px-6 pb-6 pt-4">
      {children}
    </div>
  )
}
