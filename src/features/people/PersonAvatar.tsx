import { UserIcon } from "@heroicons/react/24/solid";
import { useState } from "react";

import Image from "@/components/Image";
import { getDirectoryInitials } from "@/lib/directoryText";

type Props = {
  name: string;
  url?: string | null;
  large?: boolean;
  className?: string;
};

export default function PersonAvatar({ name, url, large, className }: Props) {
  const [failedUrl, setFailedUrl] = useState<string>();
  const initials = getDirectoryInitials(name);
  const sizeClass = large ? "ui-person-avatar-large ui-inset-highlight" : "ui-person-avatar-small";

  return (
    <div
      aria-hidden="true"
      className={["ui-person-avatar", sizeClass, className].filter(Boolean).join(" ")}
    >
      {url && url !== failedUrl ? (
        <Image
          src={url}
          alt=""
          fillContainer
          loading={large ? "eager" : "lazy"}
          className="ui-image-cover"
          onError={() => setFailedUrl(url)}
        />
      ) : (
        <>
          {large && <div className="ui-avatar-fallback-glow ui-fill-layer" />}
          {initials ? (
            <span className={large ? "ui-layer-above" : "ui-person-initials"}>{initials}</span>
          ) : (
            <UserIcon className="ui-icon-lg ui-layer-above" />
          )}
        </>
      )}
    </div>
  );
}
