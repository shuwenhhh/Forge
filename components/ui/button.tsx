import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva("btn", {
  variants: {
    variant: {
      primary: "primary",
      secondary: "secondary",
      blue: "blue",
      light: "light",
    },
  },
  defaultVariants: { variant: "primary" },
});
type Props = React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean };
export function Button({
  className,
  variant,
  asChild = false,
  ...props
}: Props) {
  const Element = asChild ? Slot : "button";
  return (
    <Element
      className={cn(buttonVariants({ variant }), className)}
      {...props}
    />
  );
}
