"use client";

import Image from "next/image";
import { Input } from "../ui/input";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useRef } from "react";

interface Props {
  route: string;
  imgSrc: string;
  placeholder: string;
  otherClasses?: string;
  iconPosition?: "left" | "right";
}

const LocalSearch = ({ route, imgSrc, placeholder, otherClasses, iconPosition = "left" }: Props) => {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const query = searchParams.get("query") || "";

  const [searchQuery, setSearchQuery] = useState(query);
  const previousSearchRef = useRef(searchQuery);

  useEffect(() => {
    // Only trigger if search actually changed
    if (previousSearchRef.current === searchQuery) return;

    previousSearchRef.current = searchQuery;

    const delayDebounceFn = setTimeout(() => {
      if (pathname !== route) return;
      const params = new URLSearchParams(searchParams);
      params.delete("page");
      if (searchQuery) params.set("query", searchQuery);
      else params.delete("query");

      const suffix = params.toString();
      router.push(suffix ? pathname + "?" + suffix : pathname, { scroll: false });
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery, route, pathname, router, searchParams]);

  return (
    <div
      className={`background-light800_darkgradient flex min-h-14 grow items-center gap-4 rounded-[10px] px-4 ${otherClasses}`}
    >
      {iconPosition === "left" && <Image src={imgSrc} width={24} height={24} alt="Search" className="cursor-pointer" />}

      <Input
        type="text"
        aria-label={placeholder}
        placeholder={placeholder}
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        className="paragraph-regular no-focus placeholder text-dark400_light700 border-none shadow-none outline-none"
      />

      {iconPosition === "right" && (
        <Image src={imgSrc} width={15} height={15} alt="Search" className="cursor-pointer" />
      )}
    </div>
  );
};

export default LocalSearch;