type MessageProps = {
  as?: "h1" | "h2" | "h3";
  title: string;
  text: string;
  children?: React.ReactNode;
};

/** One look for every empty, error and not-found message. */
export function Message({ as: Heading = "h3", title, text, children }: MessageProps) {
  return (
    <div className="flex flex-col items-start gap-4">
      <Heading className={Heading === "h1" ? "font-display text-5xl leading-tight" : "text-[26px] font-semibold"}>
        {title}
      </Heading>
      <p className="max-w-xl text-lg leading-normal text-muted">{text}</p>
      {children}
    </div>
  );
}
