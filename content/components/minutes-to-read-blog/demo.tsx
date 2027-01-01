"use client";

import MinutesToReadBlog from "@/components/ui/minutes-to-read-blog";

const photo = (id: string) => `https://images.unsplash.com/photo-${id}?w=800&h=534&q=80&auto=format&fit=crop`;

export default function Demo() {
  return (
    <div className="grid w-full place-items-center px-5 py-12 sm:px-10">
      <MinutesToReadBlog
        defaultMinutes={19}
        posts={[
          { title: "The bridge that has to be painted for ever", excerpt: "By the time the crew reaches the far end, the near end needs them again.", image: photo("1501594907352-04cda38ebc29"), imageAlt: "Red suspension bridge above the sea", href: "#bridge", minutes: 6, author: "Ines Carvalho", date: "3 March" },
          { title: "Five villages, one path, no cars", excerpt: "What happens to a place when the only way in is on foot.", image: photo("1516483638261-f4dbaf036963"), imageAlt: "Colourful houses on a cliff above the sea", href: "#villages", minutes: 9, author: "Tom Okafor", date: "24 February" },
          { title: "Seven tenths of a second of water", excerpt: "How to photograph a waterfall so that it still sounds loud.", image: photo("1476610182048-b716b8518aae"), imageAlt: "Waterfall in a green valley", href: "#water", minutes: 4, author: "Mara Lind", date: "18 February" },
          { title: "Old streets are quiet for a reason", excerpt: "Wood, paper and a hundred metres of nothing to sell.", image: photo("1493976040374-85c8e12f0c0e"), imageAlt: "Old wooden street with a pagoda in the evening", href: "#streets", minutes: 12, author: "Yusuf Demir", date: "9 February" },
          { title: "A colour that keeps houses cool", excerpt: "White is not a style here. It is an air conditioner.", image: photo("1533105079780-92b9be482077"), imageAlt: "White walls and blue doors by the sea", href: "#white", minutes: 3, author: "Ines Carvalho", date: "1 February" },
          { title: "What the lake does at night", excerpt: "One tent, three thermometers and a very long notebook.", image: photo("1501785888041-af3ef285b470"), imageAlt: "Turquoise lake between mountains", href: "#lake", minutes: 17, author: "Tom Okafor", date: "22 January" },
        ]}
      />
    </div>
  );
}
