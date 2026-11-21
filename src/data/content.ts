/** Verified migration from aidanwedge.com on 2026-11-21. See research/CONTENT-AUDIT.md. */
export type ProjectType =
  | "film"
  | "video"
  | "essay"
  | "poetry"
  | "photography"
  | "mixed-media"
  | "collection"
  | "writing";
export type ContentBlock =
  | {
      type: "paragraph" | "heading" | "quote" | "poetry";
      text: string;
      attribution?: string;
    }
  | { type: "image"; src: string; alt: string; caption?: string }
  | {
      type: "video";
      src: string;
      provider: "youtube" | "file";
      title: string;
      poster?: string;
    }
  | { type: "link"; href: string; label: string };
export interface Media {
  type: "image" | "video";
  src: string;
  title: string;
  provider?: "youtube" | "file";
  poster?: string;
}
export interface Project {
  id: string;
  slug: string;
  title: string;
  type: ProjectType;
  category: string;
  date?: string;
  displayDate?: string;
  description?: string;
  excerpt?: string;
  cover?: string;
  sourceUrl: string;
  parent?: string;
  children?: string[];
  related?: string[];
  blocks: ContentBlock[];
  media: Media[];
}

export const site = {
  name: "Aidan Wedge",
  email: "crackshotdude007@gmail.com",
  instagram: "https://www.instagram.com/crackshotdude007/",
  substack: "https://substack.com/@crackshotdude007",
  youtube: "https://www.youtube.com/@crackshotdude007",
  bio: [
    "Born in Moorseville, North Carolina.",
    "Currently lives and works out of the Toronto area.",
    "Writer, Director, Filmmaker.",
    "Silent Film, Visual Allegory, Performance Lecture.",
    "Proficient in Premiere Pro, Photoshop, After Effects, Davinci Resolve, and Touchdesigner.",
  ],
  quote:
    "As humanity moves toward unprecedented upheaval, I believe in a bright future through art.\n\nThe trumpets shall not fade.",
  portrait: "/media/aidan-wedge.jpg",
  originalUrl: "https://aidanwedge.com/",
};

export const projects: Project[] = [
  {
    id: "Q3128298087",
    slug: "death-of-the-western-icon",
    title: "Death of the Western Icon",
    type: "film",
    category: "Film",
    sourceUrl: "https://aidanwedge.com/death-of-the-western-icon",
    blocks: [
      {
        type: "video",
        src: "https://www.youtube.com/embed/lIWeb_kX9N0?si=nxaYBOjq0F_NrPR4",
        provider: "youtube",
        title: "Death of the Western Icon | A Film by Aidan Wedge",
        poster: "/media/death-of-the-western-icon.jpg",
      },
      {
        type: "paragraph",
        text: "A Film by Aidan Wedge",
      },
      {
        type: "paragraph",
        text: "Accompanied by UST/Wax - The Truth (Electronic)",
      },
    ],
    media: [
      {
        type: "video",
        src: "https://www.youtube.com/embed/lIWeb_kX9N0?si=nxaYBOjq0F_NrPR4",
        provider: "youtube",
        title: "Death of the Western Icon | A Film by Aidan Wedge",
        poster: "/media/death-of-the-western-icon.jpg",
      },
    ],
    description: "A Film by Aidan Wedge",
    related: ["rollout", "lore"],
    cover: "/media/death-of-the-western-icon.jpg",
    excerpt: "Death of the Western Icon",
  },
  {
    id: "N3041009384",
    slug: "rollout",
    title: "Rollout",
    type: "collection",
    category: "Film rollout",
    sourceUrl: "https://aidanwedge.com/rollout",
    blocks: [],
    media: [],
    parent: "death-of-the-western-icon",
    children: [
      "retrospective",
      "the-gift-of-fire",
      "the-divine-punishment",
      "pandoras-box",
      "the-release-of-evil",
      "the-allegory-of-the-cave",
      "as-above-so-below",
      "the-last-real-rockstar",
    ],
    excerpt:
      "Retrospective\nThe Gift of Fire\nThe Divine Punishment\nPandora’s Box\nThe Release of Evil\nThe Allegory of the Cave\nAs Above, So Below\nThe Last Real Rockstar",
    cover: "/media/retrospective.jpg",
  },
  {
    id: "E2397021156",
    slug: "retrospective",
    title: "Retrospective",
    type: "video",
    category: "Rollout",
    sourceUrl: "https://aidanwedge.com/retrospective-1",
    blocks: [
      {
        type: "video",
        src: "https://www.youtube.com/embed/Z4yuKsRue5Y?si=6YNc1OFUd-a2tzPn",
        provider: "youtube",
        title: "Retrospective",
        poster: "/media/retrospective.jpg",
      },
      {
        type: "paragraph",
        text: "“What a time to be alive…\n…it feels like great art only exists in the past.”",
      },
    ],
    media: [
      {
        type: "video",
        src: "https://www.youtube.com/embed/Z4yuKsRue5Y?si=6YNc1OFUd-a2tzPn",
        provider: "youtube",
        title: "Retrospective",
        poster: "/media/retrospective.jpg",
      },
      {
        type: "video",
        src: "https://freight.cargo.site/original/i/S2926021156798992488316969445570/Final.mp4",
        provider: "file",
        title: "Retrospective",
      },
    ],
    parent: "rollout",
    related: ["death-of-the-western-icon"],
    excerpt:
      "“What a time to be alive… …it feels like great art only exists in the past.”",
    cover: "/media/retrospective.jpg",
  },
  {
    id: "H0321517571",
    slug: "the-gift-of-fire",
    title: "The Gift of Fire",
    type: "video",
    category: "Rollout",
    sourceUrl: "https://aidanwedge.com/the-gift-of-fire-1",
    blocks: [
      {
        type: "video",
        src: "https://www.youtube.com/embed/XELduVFuoCI?si=x3S8b-QFAK7L2rDJ",
        provider: "youtube",
        title: "The Gift of Fire",
        poster: "/media/the-gift-of-fire.jpg",
      },
      {
        type: "paragraph",
        text: "“Fire—a new element bestowed upon Humanity by Prometheus—brought warmth and light, protection from predators, new methods of cooking, and the ability to forge metal that could last centuries.",
      },
      {
        type: "paragraph",
        text: "Humanity spent an entire generation advancing its technology with the help of Fire—but this enraged Zeus…”",
      },
    ],
    media: [
      {
        type: "video",
        src: "https://www.youtube.com/embed/XELduVFuoCI?si=x3S8b-QFAK7L2rDJ",
        provider: "youtube",
        title: "The Gift of Fire",
        poster: "/media/the-gift-of-fire.jpg",
      },
      {
        type: "video",
        src: "https://freight.cargo.site/original/i/U2926028458647486161063623813314/Final123.mp4",
        provider: "file",
        title: "The Gift of Fire",
      },
    ],
    parent: "rollout",
    related: ["death-of-the-western-icon"],
    excerpt:
      "“Fire—a new element bestowed upon Humanity by Prometheus—brought warmth and light, protection from predators, new methods of cooking, and the ability to forge metal that could last centuries. Humanity spent an entire generation advancing its technology with the help of Fire—but this enraged Zeus…”",
    cover: "/media/the-gift-of-fire.jpg",
  },
  {
    id: "L3445241113",
    slug: "the-divine-punishment",
    title: "The Divine Punishment",
    type: "video",
    category: "Rollout",
    sourceUrl: "https://aidanwedge.com/the-divine-punishment-1",
    blocks: [
      {
        type: "video",
        src: "https://www.youtube.com/embed/fNb1eDsuGVI?si=Fgj33Hi2ABPC9qNx",
        provider: "youtube",
        title: "The Divine Punishment",
        poster: "/media/the-divine-punishment.jpg",
      },
      {
        type: "paragraph",
        text: "“Zeus, ruler of Mount Olympus, often exploited his position as king of the gods to satisfy his desires and punish those who defied him.",
      },
      {
        type: "paragraph",
        text: "After Fire was stolen from the gods, Zeus first sentenced Prometheus to eternal torment. He then sent Pandora, an innocent and curious woman, down to Humanity along with a Box…”",
      },
    ],
    media: [
      {
        type: "video",
        src: "https://www.youtube.com/embed/fNb1eDsuGVI?si=Fgj33Hi2ABPC9qNx",
        provider: "youtube",
        title: "The Divine Punishment",
        poster: "/media/the-divine-punishment.jpg",
      },
      {
        type: "video",
        src: "https://freight.cargo.site/original/i/Y2926029798877230092357386922178/Finalfinal.mp4",
        provider: "file",
        title: "The Divine Punishment",
      },
    ],
    parent: "rollout",
    related: ["death-of-the-western-icon"],
    excerpt:
      "“Zeus, ruler of Mount Olympus, often exploited his position as king of the gods to satisfy his desires and punish those who defied him. After Fire was stolen from the gods, Zeus first sentenced Prometheus to eternal torment. He then sent Pandora, an innocent and curious woman, down to Humanity along",
    cover: "/media/the-divine-punishment.jpg",
  },
  {
    id: "S0445274257",
    slug: "pandoras-box",
    title: "Pandora’s Box",
    type: "video",
    category: "Rollout",
    sourceUrl: "https://aidanwedge.com/pandora%E2%80%99s-box-1",
    blocks: [
      {
        type: "video",
        src: "https://www.youtube.com/embed/uWrRDUCNkSw?si=8UdOwFFRGIUqJrCh",
        provider: "youtube",
        title: "Pandora’s Box",
        poster: "/media/pandoras-box.jpg",
      },
      {
        type: "paragraph",
        text: "“Pandora, beautiful and curious, was a blessing to Humanity. Her inquisitive nature led to the utilization of the Fire gifted by Prometheus, allowing Humanity to technologically advance.",
      },
      {
        type: "paragraph",
        text: "However, it was ultimately her abundant curiosity that precipitated the downfall of the masses when she opened the Box of Evils…”",
      },
    ],
    media: [
      {
        type: "video",
        src: "https://www.youtube.com/embed/uWrRDUCNkSw?si=8UdOwFFRGIUqJrCh",
        provider: "youtube",
        title: "Pandora’s Box",
        poster: "/media/pandoras-box.jpg",
      },
      {
        type: "video",
        src: "https://freight.cargo.site/original/i/S2926033524086515313559078463682/Finalfinal.mp4",
        provider: "file",
        title: "Pandora’s Box",
      },
    ],
    parent: "rollout",
    related: ["death-of-the-western-icon"],
    excerpt:
      "“Pandora, beautiful and curious, was a blessing to Humanity. Her inquisitive nature led to the utilization of the Fire gifted by Prometheus, allowing Humanity to technologically advance. However, it was ultimately her abundant curiosity that precipitated the downfall of the masses when she opened th",
    cover: "/media/pandoras-box.jpg",
  },
  {
    id: "N0353557298",
    slug: "the-release-of-evil",
    title: "The Release of Evil",
    type: "video",
    category: "Rollout",
    sourceUrl: "https://aidanwedge.com/the-release-of-evil-1",
    blocks: [
      {
        type: "video",
        src: "https://www.youtube.com/embed/HjUpJubyGnQ?si=QCr8sfOMBTT_MDPk",
        provider: "youtube",
        title: "The Release of Evil",
        poster: "/media/the-release-of-evil.jpg",
      },
      {
        type: "paragraph",
        text: "“Curated by Zeus as vengeance against Humanity, Pandora’s Box contained all the Evils of the world.",
      },
      {
        type: "paragraph",
        text: "Once Pandora opened the Box, Fire—initially a beneficial tool—quickly became an instrument of Evil for forging weapons and waging war, thus turning it into a device of mass destruction...”",
      },
    ],
    media: [
      {
        type: "video",
        src: "https://www.youtube.com/embed/HjUpJubyGnQ?si=QCr8sfOMBTT_MDPk",
        provider: "youtube",
        title: "The Release of Evil",
        poster: "/media/the-release-of-evil.jpg",
      },
      {
        type: "video",
        src: "https://freight.cargo.site/original/i/X2926037670232053552739028330690/Final10-05.mp4",
        provider: "file",
        title: "The Release of Evil",
      },
    ],
    parent: "rollout",
    related: ["death-of-the-western-icon"],
    excerpt:
      "“Curated by Zeus as vengeance against Humanity, Pandora’s Box contained all the Evils of the world. Once Pandora opened the Box, Fire—initially a beneficial tool—quickly became an instrument of Evil for forging weapons and waging war, thus turning it into a device of mass destruction...”",
    cover: "/media/the-release-of-evil.jpg",
  },
  {
    id: "Q1181984878",
    slug: "the-allegory-of-the-cave",
    title: "The Allegory of the Cave",
    type: "video",
    category: "Rollout",
    sourceUrl: "https://aidanwedge.com/the-allegory-of-the-cave-1",
    blocks: [
      {
        type: "video",
        src: "https://www.youtube.com/embed/_b3knbD17o0?si=J3d3Pr5wJex1DF31",
        provider: "youtube",
        title: "The Allegory of the Cave",
        poster: "/media/the-allegory-of-the-cave.jpg",
      },
      {
        type: "paragraph",
        text: "“Chained prisoners sit in a Cave, facing a wall onto which Shadows are cast. The prisoners mistake the Shadows on the wall for reality—their visible world is their entire world.",
      },
      {
        type: "paragraph",
        text: "When a prisoner escapes, they see the true world and realize the Shadows were illusions. The newly freed prisoner pities those who remain behind and is compelled to return to the Cave...”",
      },
    ],
    media: [
      {
        type: "video",
        src: "https://www.youtube.com/embed/_b3knbD17o0?si=J3d3Pr5wJex1DF31",
        provider: "youtube",
        title: "The Allegory of the Cave",
        poster: "/media/the-allegory-of-the-cave.jpg",
      },
      {
        type: "video",
        src: "https://freight.cargo.site/original/i/K2926039335087599693173480777922/final1-50.mp4",
        provider: "file",
        title: "The Allegory of the Cave",
      },
    ],
    parent: "rollout",
    related: ["death-of-the-western-icon"],
    excerpt:
      "“Chained prisoners sit in a Cave, facing a wall onto which Shadows are cast. The prisoners mistake the Shadows on the wall for reality—their visible world is their entire world. When a prisoner escapes, they see the true world and realize the Shadows were illusions. The newly freed prisoner pities t",
    cover: "/media/the-allegory-of-the-cave.jpg",
  },
  {
    id: "V0326248488",
    slug: "as-above-so-below",
    title: "As Above, So Below",
    type: "video",
    category: "Rollout",
    sourceUrl: "https://aidanwedge.com/as-above,-so-below",
    blocks: [
      {
        type: "video",
        src: "https://www.youtube.com/embed/UckkixGHsXo?si=c6jdDkzng8DogJcz",
        provider: "youtube",
        title: "As Above, So Below",
        poster: "/media/as-above-so-below.jpg",
      },
      {
        type: "paragraph",
        text: "“There is a war going on—a spiritual one. Humanity’s viewership is suppressed; they have been forced to reside in Evil, their freedom subjugated, and the Wind is too strong for them to realize it.",
      },
      {
        type: "paragraph",
        text: "The path to Enlightenment is not easy, but a strenuous journey to find the remnants of Beauty, Truth, and Goodness, in hope of sharing them with those who have fallen into Evil.”",
      },
    ],
    media: [
      {
        type: "video",
        src: "https://www.youtube.com/embed/UckkixGHsXo?si=c6jdDkzng8DogJcz",
        provider: "youtube",
        title: "As Above, So Below",
        poster: "/media/as-above-so-below.jpg",
      },
      {
        type: "video",
        src: "https://freight.cargo.site/original/i/I2926041752976132410579249293506/final.mp4",
        provider: "file",
        title: "As above, so below (Good & Evil)",
      },
    ],
    parent: "rollout",
    related: ["death-of-the-western-icon"],
    excerpt:
      "“There is a war going on—a spiritual one. Humanity’s viewership is suppressed; they have been forced to reside in Evil, their freedom subjugated, and the Wind is too strong for them to realize it. The path to Enlightenment is not easy, but a strenuous journey to find the remnants of Beauty, Truth, a",
    cover: "/media/as-above-so-below.jpg",
  },
  {
    id: "Z0745127161",
    slug: "the-last-real-rockstar",
    title: "The Last Real Rockstar",
    type: "video",
    category: "Rollout",
    sourceUrl: "https://aidanwedge.com/the-last-real-rockstar",
    blocks: [
      {
        type: "video",
        src: "https://www.youtube.com/embed/4o26m1Wr22M?si=odl1deiS42lojZZX",
        provider: "youtube",
        title: "The Last Real Rockstar",
        poster: "/media/the-last-real-rockstar.jpg",
      },
      {
        type: "paragraph",
        text: "“Kurt Cobain—an icon in music and culture, a disruptor of genre, a pioneer of expression, a true rebel, and the last real rockstar this world has yet to see.",
      },
      {
        type: "paragraph",
        text: "He came before the Internet and died before it could take over.",
      },
      {
        type: "paragraph",
        text: "With Evil now in control, how can we move forward? The answer lies in the past—in the Western Icon.”",
      },
    ],
    media: [
      {
        type: "video",
        src: "https://www.youtube.com/embed/4o26m1Wr22M?si=odl1deiS42lojZZX",
        provider: "youtube",
        title: "The Last Real Rockstar",
        poster: "/media/the-last-real-rockstar.jpg",
      },
    ],
    parent: "rollout",
    related: ["death-of-the-western-icon"],
    excerpt:
      "“Kurt Cobain—an icon in music and culture, a disruptor of genre, a pioneer of expression, a true rebel, and the last real rockstar this world has yet to see. He came before the Internet and died before it could take over. With Evil now in control, how can we move forward? The answer lies in the past",
    cover: "/media/the-last-real-rockstar.jpg",
  },
  {
    id: "M2973263249",
    slug: "lore",
    title: "Lore",
    type: "writing",
    category: "Film lore",
    sourceUrl: "https://aidanwedge.com/lore",
    blocks: [
      {
        type: "heading",
        text: "1945",
      },
      {
        type: "paragraph",
        text: "The war is over. Technology advances and the cultural horizon expands.",
      },
      {
        type: "paragraph",
        text: "“The Western Icon changed my life…”",
      },
      {
        type: "heading",
        text: "1994",
      },
      {
        type: "paragraph",
        text: "Kurt Cobain dies.",
      },
      {
        type: "paragraph",
        text: "An Abrupt Crash—the Western Icon is dead.",
      },
      {
        type: "heading",
        text: "1995",
      },
      {
        type: "paragraph",
        text: "The Internet becomes fully commercialized.",
      },
      {
        type: "paragraph",
        text: "A new element…",
      },
      {
        type: "paragraph",
        text: "Prometheus steals Fire from the gods to gift to Humanity. Zeus discovers this and sentences Prometheus to eternal torment.",
      },
      {
        type: "paragraph",
        text: "Zeus then sends Pandora—an innocent, curious woman—down to Humanity along with a Box.",
      },
      {
        type: "paragraph",
        text: "Pandora’s inquisitive nature led to the utilization of Fire, allowing Humanity to technologically advance.",
      },
      {
        type: "heading",
        text: "2020",
      },
      {
        type: "paragraph",
        text: "However, it was her abundance of curiosity which precipitated the downfall of Humanity when she opened the Box.",
      },
      {
        type: "paragraph",
        text: "Fire—initially a beneficial tool—quickly became an instrument of Evil.",
      },
      {
        type: "paragraph",
        text: "Humanity now resides in the Cave, their viewership enthralled by the Shadows.",
      },
      {
        type: "paragraph",
        text: "Their visible world is their entire world.",
      },
      {
        type: "heading",
        text: "2025",
      },
      {
        type: "paragraph",
        text: "One of them escapes and sees the true world—the Shadows were illusions.",
      },
      {
        type: "paragraph",
        text: "They pity those who remained behind and are compelled to return.",
      },
      {
        type: "heading",
        text: "Present Day",
      },
      {
        type: "paragraph",
        text: "When they return, they attempt to share this newly found Truth.",
      },
      {
        type: "paragraph",
        text: "Humanity chooses ignorance.",
      },
      {
        type: "paragraph",
        text: "They are left no other choice but to take control of the Shadow apparatus and convince Humanity to leave via the medium they already trust.",
      },
    ],
    media: [],
    parent: "death-of-the-western-icon",
    related: ["rollout", "death-of-the-western-icon"],
    excerpt: "1945",
  },
  {
    id: "A2051945748",
    slug: "micros",
    title: "Micros",
    type: "collection",
    category: "Moving image",
    sourceUrl: "https://aidanwedge.com/micros",
    blocks: [],
    media: [],
    children: [
      "perfect-blue",
      "coil",
      "coyote",
      "spark",
      "doppler",
      "harder-to-reach-than-god",
      "caustic",
    ],
    cover: "/media/perfect-blue.jpg",
  },
  {
    id: "OY1_T04u2C0",
    slug: "perfect-blue",
    title: "Perfect Blue",
    type: "video",
    category: "Micros",
    sourceUrl: "https://aidanwedge.com/micros",
    blocks: [
      {
        type: "video",
        src: "https://www.youtube.com/embed/OY1_T04u2C0?si=a87JhyDEO-7YUWJ1",
        provider: "youtube",
        title: "Perfect Blue",
        poster: "/media/perfect-blue.jpg",
      },
    ],
    media: [
      {
        type: "video",
        src: "https://www.youtube.com/embed/OY1_T04u2C0?si=a87JhyDEO-7YUWJ1",
        provider: "youtube",
        title: "Perfect Blue",
        poster: "/media/perfect-blue.jpg",
      },
    ],
    parent: "micros",
    cover: "/media/perfect-blue.jpg",
  },
  {
    id: "0U78ugbtjnw",
    slug: "coil",
    title: "Coil",
    type: "video",
    category: "Micros",
    sourceUrl: "https://aidanwedge.com/micros",
    blocks: [
      {
        type: "video",
        src: "https://www.youtube.com/embed/0U78ugbtjnw?si=LcSqIas7LiS_5lSC",
        provider: "youtube",
        title: "Coil",
        poster: "/media/coil.jpg",
      },
    ],
    media: [
      {
        type: "video",
        src: "https://www.youtube.com/embed/0U78ugbtjnw?si=LcSqIas7LiS_5lSC",
        provider: "youtube",
        title: "Coil",
        poster: "/media/coil.jpg",
      },
    ],
    parent: "micros",
    cover: "/media/coil.jpg",
  },
  {
    id: "syx1wacEu8U",
    slug: "coyote",
    title: "Coyote",
    type: "video",
    category: "Micros",
    sourceUrl: "https://aidanwedge.com/micros",
    blocks: [
      {
        type: "video",
        src: "https://www.youtube.com/embed/syx1wacEu8U?si=jk1l6mVO6GsuXNlW",
        provider: "youtube",
        title: "Coyote",
        poster: "/media/coyote.jpg",
      },
    ],
    media: [
      {
        type: "video",
        src: "https://www.youtube.com/embed/syx1wacEu8U?si=jk1l6mVO6GsuXNlW",
        provider: "youtube",
        title: "Coyote",
        poster: "/media/coyote.jpg",
      },
    ],
    parent: "micros",
    cover: "/media/coyote.jpg",
  },
  {
    id: "pw1Tev7JoVA",
    slug: "spark",
    title: "Spark",
    type: "video",
    category: "Micros",
    sourceUrl: "https://aidanwedge.com/micros",
    blocks: [
      {
        type: "video",
        src: "https://www.youtube.com/embed/pw1Tev7JoVA?si=MlMqHF2Fsaij2BbG",
        provider: "youtube",
        title: "Spark",
        poster: "/media/spark.jpg",
      },
    ],
    media: [
      {
        type: "video",
        src: "https://www.youtube.com/embed/pw1Tev7JoVA?si=MlMqHF2Fsaij2BbG",
        provider: "youtube",
        title: "Spark",
        poster: "/media/spark.jpg",
      },
    ],
    parent: "micros",
    cover: "/media/spark.jpg",
  },
  {
    id: "sNmkEG7BXPo",
    slug: "doppler",
    title: "Doppler",
    type: "video",
    category: "Micros",
    sourceUrl: "https://aidanwedge.com/micros",
    blocks: [
      {
        type: "video",
        src: "https://www.youtube.com/embed/sNmkEG7BXPo?si=um103fMJEq_rc85Z",
        provider: "youtube",
        title: "Doppler",
        poster: "/media/doppler.jpg",
      },
    ],
    media: [
      {
        type: "video",
        src: "https://www.youtube.com/embed/sNmkEG7BXPo?si=um103fMJEq_rc85Z",
        provider: "youtube",
        title: "Doppler",
        poster: "/media/doppler.jpg",
      },
    ],
    parent: "micros",
    cover: "/media/doppler.jpg",
  },
  {
    id: "U3sfjyyGk8A",
    slug: "harder-to-reach-than-god",
    title: "Harder To Reach Than God",
    type: "video",
    category: "Micros",
    sourceUrl: "https://aidanwedge.com/micros",
    blocks: [
      {
        type: "video",
        src: "https://www.youtube.com/embed/U3sfjyyGk8A?si=wzrtQRohp8HCrHi5",
        provider: "youtube",
        title: "Harder To Reach Than God",
        poster: "/media/harder-to-reach-than-god.jpg",
      },
    ],
    media: [
      {
        type: "video",
        src: "https://www.youtube.com/embed/U3sfjyyGk8A?si=wzrtQRohp8HCrHi5",
        provider: "youtube",
        title: "Harder To Reach Than God",
        poster: "/media/harder-to-reach-than-god.jpg",
      },
    ],
    parent: "micros",
    cover: "/media/harder-to-reach-than-god.jpg",
  },
  {
    id: "o7JR8y4c9Ic",
    slug: "caustic",
    title: "Caustic",
    type: "video",
    category: "Micros",
    sourceUrl: "https://aidanwedge.com/micros",
    blocks: [
      {
        type: "video",
        src: "https://www.youtube.com/embed/o7JR8y4c9Ic?si=kkeXWzKohT2FX0fU",
        provider: "youtube",
        title: "Caustic",
        poster: "/media/caustic.jpg",
      },
    ],
    media: [
      {
        type: "video",
        src: "https://www.youtube.com/embed/o7JR8y4c9Ic?si=kkeXWzKohT2FX0fU",
        provider: "youtube",
        title: "Caustic",
        poster: "/media/caustic.jpg",
      },
    ],
    parent: "micros",
    cover: "/media/caustic.jpg",
  },
  {
    id: "P1241708492",
    slug: "scripture",
    title: "Scripture",
    type: "collection",
    category: "Writing",
    sourceUrl: "https://aidanwedge.com/scripture",
    blocks: [],
    media: [],
    children: [
      "other-side-of-embarrassment",
      "the-want-to-be-wanted",
      "copy-paste-consume",
      "burger-music-stifles",
      "the-over-optimization-of-everything",
      "the-future-of-art-metaphysics",
      "monoculture-exists-and-always-will",
    ],
    excerpt:
      "The Other Side of Embarrassment 11/11/26\nThe Want to Be Wanted 09/24/26\nCopy, Paste, Consume 08/22/26\nBurger Music Stifles 07/12/26\nOver-Optimization of Everything 06/14/26\nFuture of Art: Metaphysics 05/24/26\nMonoculture Exists, and Always Will 05/11/26",
  },
  {
    id: "E1887850906",
    slug: "other-side-of-embarrassment",
    title: "The Other Side of Embarrassment",
    type: "essay",
    category: "Scripture",
    sourceUrl: "https://aidanwedge.com/other-side-of-embarrassment",
    blocks: [
      {
        type: "paragraph",
        text: '"Embarrassment is an underexplored emotion, go out there and make a fool of yourself." - Austin Butler',
      },
      {
        type: "paragraph",
        text: "What is over that ridge?\nWhat could possibly be over that ridge?",
      },
      {
        type: "heading",
        text: "1.1",
      },
      {
        type: "paragraph",
        text: "Nothing.\nThere is no reason for a rational human being to embarrass themselves.\nFor a rational human being, that is.\nEmbarrassment is the ridge.\nThere is no telling on what happens on the other side.\nTherefore, you must have faith.",
      },
      {
        type: "heading",
        text: "1.4",
      },
      {
        type: "paragraph",
        text: "Nothing.\n“Then why pursure nothing?”\nThere is nothing on both sides that will suffice.\nThe pro (pre-embarrassment) and the anti (post-embarrassment) are equally futile.\nIt’s the exchange that matters.\nThe embarrassment itself is like the acceleration, the high, and maybe even the only reason to live.",
      },
      {
        type: "heading",
        text: "3.2",
      },
      {
        type: "paragraph",
        text: "Nothing.\nThat’s the point.\nIt’s completely free.\nThough, freedom is not free, but a costly toll on ones yearn for external agency.\nFreedom is directionless.\nIt leads one to become a slave to potentialities.\n“North, East, South, West.”\nIt’s too much for the individual mind to comprehend.\nResult = Internal Combustion.\nYou break down.\nAn incomplete awakening.\nIf you can survive this; rebirth.\nThe Self comes to fruition.",
      },
      {
        type: "heading",
        text: "6.1",
      },
      {
        type: "paragraph",
        text: "Nothing.\nGet it!\nThere is nothing!\nAbsolute nothing, but you!\nYou are the thing!\nYou are the endless horizon!\nYOU ARE ON THE OTHER SIDE OF EMBARRASSMENT!\nTHERE IS NOTHING, BUT YOU!\nYOU DON’T INHERENTLY SEE YOU!\nTHOUGH, YOU MUST SEE YOU TO AWAKEN AGENCY!\nYOU HAVE BEEN THE ANSWER ALL ALONG!",
      },
      {
        type: "heading",
        text: "8.5",
      },
      {
        type: "paragraph",
        text: "Nothing.\nAnd that’s fine by me.\nI don’t want to be free.\nTo be free—in the contemporary—is to be a hermit.\nThe hermit dies an early, spiritual death.\nThe freedom I seek is found within the confinements of my flesh.\nHuman life is the only thing that matters.\nWhat is a beautiful view with no one to share it with?\nWhat is stillness without chaos?\nWhat is an escape if not priorly threatened?",
      },
      {
        type: "heading",
        text: "0.0",
      },
      {
        type: "paragraph",
        text: 'Nothing.\nThere is nothing, but you.\nYou are on the other side of embarrassment.\nToo late to explore the world, too early to explore the universe, just in time to explore the self.\n“...go out there and make a fool of yourself."',
      },
    ],
    media: [],
    parent: "scripture",
    date: "2026-11-11",
    displayDate: "11/11/26",
    excerpt:
      '"Embarrassment is an underexplored emotion, go out there and make a fool of yourself." - Austin Butler',
  },
  {
    id: "O2156560133",
    slug: "the-want-to-be-wanted",
    title: "The Want to Be Wanted",
    type: "essay",
    category: "Scripture",
    sourceUrl: "https://aidanwedge.com/the-want-to-be-wanted",
    blocks: [
      {
        type: "paragraph",
        text: "Are you needed?\nIs your being a necessity to others?\nWhat value do you provide?\nWhy should you exist?",
      },
      {
        type: "paragraph",
        text: "Do those questions need to be answered by others for you to feel significant?",
      },
      {
        type: "paragraph",
        text: "Can you give yourself significance without deeming it as arrogance?",
      },
      {
        type: "paragraph",
        text: "Why can’t you give yourself significance?\nIs your judgement insignificant?\nAre you insignificant?",
      },
      {
        type: "paragraph",
        text: "Who will answer those questions?\nWho will make you significant?",
      },
      {
        type: "paragraph",
        text: "You must surround yourself with significant others.\nSurely it will make you significant.\nBut what if they, too, seek to be significant?",
      },
      {
        type: "paragraph",
        text: "How will you ever become significant?\nWho will be your saviour?",
      },
      {
        type: "paragraph",
        text: "The General\n“You are significant.”",
      },
      {
        type: "paragraph",
        text: "After releasing Death of the Western Icon, I felt incredibly dissapointed.",
      },
      {
        type: "paragraph",
        text: "Not in myself, but in my anonymous saviour.\nThey didn’t like. They didn’t comment. They didn’t share.\nWhy would they let me down?",
      },
      {
        type: "paragraph",
        text: "“Witness me now in all my glory!” I thought.\nBut I was wrong.",
      },
      {
        type: "paragraph",
        text: "In retrospect, I’m glad the anonymous saviour never reached out.\nIf things went “my way”, I would never be living in my car, traveling the US, and experiencing the turmoil I am currently facing.",
      },
      {
        type: "paragraph",
        text: "I want to be wanted (elsewhere from home, that is).\nI want that call to action.",
      },
      {
        type: "paragraph",
        text: "“We’ve been watching you for years and we think you’re the chosen one...”",
      },
      {
        type: "paragraph",
        text: "Sadly, that will never happen.\nNever ever.\nOnly in my wildest dreams.",
      },
      {
        type: "paragraph",
        text: "This desire for significance persists in each one of us.\nIf left unchecked—a victim of exploitation.",
      },
      {
        type: "paragraph",
        text: "Luckily for me, I discovered The General.",
      },
      {
        type: "paragraph",
        text: "I now feel significant.",
      },
    ],
    media: [],
    parent: "scripture",
    date: "2026-09-24",
    displayDate: "09/24/26",
    excerpt:
      "Are you needed?\nIs your being a necessity to others?\nWhat value do you provide?\nWhy should you exist?",
  },
  {
    id: "Y0739565752",
    slug: "copy-paste-consume",
    title: "Copy, Paste, Consume",
    type: "essay",
    category: "Scripture",
    sourceUrl: "https://aidanwedge.com/copy-paste-consume",
    blocks: [
      {
        type: "paragraph",
        text: "Today, I found out Michael Mann was officially developing Heat 2...",
      },
      {
        type: "paragraph",
        text: "Get the fuck out of here. I’m so over it.",
      },
      {
        type: "paragraph",
        text: "Exploiting the audience’s ravenous craving for nostalgia.",
      },
      {
        type: "paragraph",
        text: "Heat (1995) is in my top 5. It perfectly captures the dispute between cop and robber, and how the two understand each other better than anyone in the world but just so happen to be in opposing lines of work.",
      },
      {
        type: "paragraph",
        text: "Though, it was ultimately how the film ended which made me adore it. As the two characters interlock hands, and the cinema score picks up, everything is seamless—complete catharsis, a moment of frisson.",
      },
      {
        type: "paragraph",
        text: "An abomination it is; future generations will not get to experience that moment the same way I did knowing there is a sequel, that the question gets answered.",
      },
      {
        type: "paragraph",
        text: "Why ruin the rhetorical ending?",
      },
      {
        type: "paragraph",
        text: "When the question doesn’t get answered, it is up to the viewer to come to their own conclusion.",
      },
      {
        type: "paragraph",
        text: "The act of thought, especially when concluding a story or an idea, is crucial for those who lack imaginary prowess to think in its entirety. The work is supposed to guide you to the end, leaving it up to you to put the icing on the cake or the killing blow.",
      },
      {
        type: "paragraph",
        text: "The past is our future. We should not ignore it, nor should we overindulged. Though, it is the current overindulgence of the previous which leads me to feel deeply jaded.",
      },
      {
        type: "paragraph",
        text: "Suffocation from the surfeit of the immediate saeculum.",
      },
    ],
    media: [],
    parent: "scripture",
    date: "2026-08-22",
    displayDate: "08/22/26",
    excerpt:
      "Today, I found out Michael Mann was officially developing Heat 2...",
  },
  {
    id: "J2911508662",
    slug: "burger-music-stifles",
    title: "Burger Music Stifles",
    type: "essay",
    category: "Scripture",
    sourceUrl: "https://aidanwedge.com/burger-music-stifles",
    blocks: [
      {
        type: "paragraph",
        text: "Why does Gen Z hate Burger Music so much?",
      },
      {
        type: "paragraph",
        text: "“Burger Music” is the second coming of “Coworker Music”, though due to it’s relevancy, this article is written in regards to Burger Music.",
      },
      {
        type: "paragraph",
        text: "To deter you from insanity, I’ve abbreviated Burger Music to “BM”.",
      },
      {
        type: "paragraph",
        text: "In simple terms; BM is not genre nor sub-genre. Instead, it is a broad category of music which lacks substance/appeal to the youth of today.",
      },
      {
        type: "paragraph",
        text: "To be brutally honest, I personally wouldn’t put BM on the pedestal of music/art. It does not elevate the soul toward the divine. I’d go as far as saying BM is noise pollution—doing more harm than good.",
      },
      {
        type: "paragraph",
        text: "That will come off caustic to most, but considering the current decline of Western civilization and the meaning crisis Gen Z is facing, I find BM to be an outright dismissal of the great upheaval we are rapidly approaching.",
      },
      {
        type: "paragraph",
        text: "The majority BM inherently falls under totalitarian optimism—pure ignorance. To “hoot & hollar” about nonsense is utterly appalling in correlation to the collective challenge we, the youth, experience today.",
      },
      {
        type: "paragraph",
        text: "I’m a strong believer in the positive impact art can have on the masses during hard times, and to be quite frank I am optimistic about the future, though, we need ART, not entertainment.",
      },
    ],
    media: [],
    parent: "scripture",
    date: "2026-07-12",
    displayDate: "07/12/26",
    excerpt: "Why does Gen Z hate Burger Music so much?",
  },
  {
    id: "M0062290094",
    slug: "the-over-optimization-of-everything",
    title: "The Over-Optimization of Everything",
    type: "essay",
    category: "Scripture",
    sourceUrl: "https://aidanwedge.com/the-over-optimization-of-everything",
    blocks: [
      {
        type: "paragraph",
        text: "Algorithmic pieces of flesh.",
      },
      {
        type: "paragraph",
        text: "We fear artificial intelligence will replace us, but what part of you is still natural?",
      },
      {
        type: "paragraph",
        text: "How can AI “takeover” when you’ve already deteriorated your natural prowess, such as deep thought and intuition? What is left for AI to conquer which you have not already given up?",
      },
      {
        type: "paragraph",
        text: "The same applies when it comes to AI replacing art. The mainstream produces vapidity. Beauty—a transcendental property of existence—has been forgotten.",
      },
      {
        type: "paragraph",
        text: "AI will only “replace us” due to an absence.",
      },
      {
        type: "paragraph",
        text: "Everything is in critical condition, our humanity is at an all time low, and the collective unconscious is up for grabs.",
      },
      {
        type: "paragraph",
        text: "How did we get here? This all stems from late-stage capitalism.",
      },
      {
        type: "paragraph",
        text: "Capitalism, at its core, is simply monetary optimization. Every action is made with the idea of financial progress in mind.",
      },
      {
        type: "paragraph",
        text: "Think of the minds of capitalists through this analogy of the ledger:",
      },
      {
        type: "paragraph",
        text: "Income is positive. Expense is negative. There is no neutral—it is either positive or negative.",
      },
      {
        type: "paragraph",
        text: "This belief system has been indoctrinated into us since birth, though, it has never been this potent. Recently, it has been gaining prevalence through online hustle culture.",
      },
      {
        type: "paragraph",
        text: "From the “Day in the life of an X” to the “If my life doesn’t look like Y at 25” videos—the narrative of optimization is being pushed harder than ever.",
      },
      {
        type: "paragraph",
        text: "To add, the idea of progress has become entirely physical/technical—metaphysical progress is no longer apparent. Dreams, visions, and thoughts have all come to a halt.",
      },
      {
        type: "paragraph",
        text: "Are we not already artificial?",
      },
      {
        type: "paragraph",
        text: "Though, I must add, optimization is not the enemy. Progress is important, it is necessary for human evolution and exploration of the universe, but it is the context in which progress is being pushed.",
      },
      {
        type: "paragraph",
        text: "We’ve consumed enough, and we don’t need to consume anymore.",
      },
      {
        type: "paragraph",
        text: "We need redesigned institutions that prioritize the natural, human experience, but don’t discredit the artificial either—perfect harmony, a balance between tradition and technology.",
      },
    ],
    media: [],
    parent: "scripture",
    date: "2026-06-14",
    displayDate: "06/14/26",
    excerpt: "Algorithmic pieces of flesh.",
  },
  {
    id: "C3855810963",
    slug: "the-future-of-art-metaphysics",
    title: "The Future of Art: Metaphysics",
    type: "essay",
    category: "Scripture",
    sourceUrl: "https://aidanwedge.com/the-future-of-art-metaphysics",
    blocks: [
      {
        type: "paragraph",
        text: "Authenticity, Intention, and Meaning.",
      },
      {
        type: "paragraph",
        text: "In my last article, I talked about how monoculture was merely a label to depict the trend in consumerism throughout the late 20th century—I want to expand on this.",
      },
      {
        type: "paragraph",
        text: "During the “Golden Age of Hollywood”, simply creating a film with a good story would bring you large amounts of success in the industry. This was due to the technological (quality) expanse in the practice of film itself. Even throughout the 70’s when music supposedly “peaked”, you could make it as an artist by creating good music—there was no surreal intention needed to cultivate the attention of the masses.",
      },
      {
        type: "paragraph",
        text: "Fast forward to now; we’ve exhausted all technical possibilities.",
      },
      {
        type: "paragraph",
        text: "All the music we could make has been made. All the film we could make has been made. All the clothes we could make has been made.",
      },
      {
        type: "paragraph",
        text: "What is there left for us to do? If we cannot create anything technically new, than how can we move forward? I like to look at it like this…",
      },
      {
        type: "paragraph",
        text: "How many times have you said “hey how’s it going?” to someone at work, at the gym, or in any corner of the universe—probably more than you can count. Now how many of times did it lead to a memorable conversation—not that many.",
      },
      {
        type: "paragraph",
        text: "To the few that you can recall—what made them memorable? Why are they ingrained into you?",
      },
      {
        type: "paragraph",
        text: "The answer: it was personable.",
      },
      {
        type: "paragraph",
        text: "You could ask the exact same question (the technical) to every single person on Earth, but not every answer will be memorable—why? Authenticity.",
      },
      {
        type: "paragraph",
        text: "This logic applies to art.",
      },
      {
        type: "paragraph",
        text: "When Timothée Chalamet said he was “in the pursuit of greatness”, I resonated with that. In all honesty, there are better actors than Timothée Chalamet, and to be real, I wasn’t a huge fan of Marty Supreme, but no matter of the technicality, I adore the film anyways because of Timothée Chalamet’s spoken word revealing his deeper intentions behind acting and being a figure in the media.",
      },
      {
        type: "paragraph",
        text: "Another prime example of this is The Hellp. At first, I thought their music was weird and far from what culture needed, but as I tuned into their interviews, and watched Noah Dillons lectures, I realized they were elevating culture in ways most will remain oblivious to.",
      },
      {
        type: "paragraph",
        text: "This idea applies to Kurt Cobain as well. Truthfully, I don’t listen to Nirvana, but Kurt Cobain—his ideals and perspectives shaped me as a human, and for that, there is love.",
      },
      {
        type: "paragraph",
        text: "In summary; 100 years ago, creating art was authentic because the technology was NEW—technical production was authenticity itself. There was no need to give speeches about world views and ideologies—you were loved for simply creating art.",
      },
      {
        type: "paragraph",
        text: "Now, the art on it’s own is not enough. Yes, there is still room to technically progress further, but in a digital landscape where a material monoculture no longer exists, conformation to genre/medium will do you more harm than good.",
      },
      {
        type: "link",
        href: "https://substack.com/@crackshotdude007",
        label: "Substack",
      },
    ],
    media: [],
    parent: "scripture",
    date: "2026-05-24",
    displayDate: "05/24/26",
    excerpt: "Authenticity, Intention, and Meaning.",
  },
  {
    id: "K1955940926",
    slug: "monoculture-exists-and-always-will",
    title: "Monoculture Exists, and Always Will",
    type: "essay",
    category: "Scripture",
    sourceUrl: "https://aidanwedge.com/monoculture-exists,-and-always-will",
    blocks: [
      {
        type: "paragraph",
        text: "Dynamicity",
      },
      {
        type: "paragraph",
        text: "For the past year, I believed monoculture to have perished, and that this world was now ridden with individuality. This was partially due to the unescapable fear-mongering found in Instagram comment sections, but in all honesty, I came to this belief through my own observation of the world around me.",
      },
      {
        type: "paragraph",
        text: "Though, after extensive research working on Death of the Western Icon, I’ve come to the realization that monoculture was merely a label to depict the trend in consumerism cultivated by the collective youth throughout the late 20th century, due to the consistent technological advancement, and cultural horizon expanse post WW2.",
      },
      {
        type: "paragraph",
        text: "Monoculture still exists today, but now it transcends the physical plane. Therefore, viewing it from the material world, it appears as if we are no longer “in this together”.",
      },
      {
        type: "paragraph",
        text: "How do I know this?",
      },
      {
        type: "paragraph",
        text: "I trust my intuition.",
      },
      {
        type: "paragraph",
        text: "“Your eyes can deceive you. Don’t trust them” - Ben Kenobi",
      },
      {
        type: "paragraph",
        text: "If we judge purely on the material, then yes—we are quite the heterogeneous population. If we judge on the metaphysical—we are right where we should be.",
      },
      {
        type: "paragraph",
        text: "Monoculture is a reaction to whichever great upheaval presents itself to the masses.",
      },
      {
        type: "paragraph",
        text: "Fictional scenario: The Galactic Empire has just started building the Death Star. Once built, they plan to destroy your solar system. Your neighbours are annoying, and you hate the owner of the local cantina, but if you don’t come together, you and everyone you know will die. You are left with no choice but to forgive and forget, unite, and rebel against the opposition.",
      },
      {
        type: "paragraph",
        text: "What change are we, the youth, experiencing in this rapidly evolving digital world? Whatever it is, that is our monoculture.",
      },
      {
        type: "link",
        href: "https://substack.com/@crackshotdude007",
        label: "Substack",
      },
    ],
    media: [],
    parent: "scripture",
    date: "2026-05-11",
    displayDate: "05/11/26",
    excerpt: "Dynamicity",
  },
  {
    id: "I3473219353",
    slug: "clients",
    title: "Clients",
    type: "collection",
    category: "Collaborations",
    sourceUrl: "https://aidanwedge.com/clients",
    blocks: [],
    media: [],
    children: ["lior-iliaev", "first-class-fest"],
    excerpt: "Lior Iliaev\nFirst Class Fest",
    cover: "/media/lior-iliaev.jpg",
  },
  {
    id: "X3051570118",
    slug: "lior-iliaev",
    title: "Lior Iliaev",
    type: "video",
    category: "Collaboration",
    sourceUrl: "https://aidanwedge.com/lior-iliaev",
    blocks: [
      {
        type: "video",
        src: "https://youtu.be/PeoyboJKsRo?si=zrxPR0mSXTIWKngi",
        provider: "youtube",
        title: "Lior Iliaev",
        poster: "/media/lior-iliaev.jpg",
      },
      {
        type: "paragraph",
        text: "Directed by Lior Iliaev\nShot/Edited by Aidan Wedge",
      },
      {
        type: "paragraph",
        text: "November 2024 - July 2025",
      },
    ],
    media: [
      {
        type: "video",
        src: "https://youtu.be/PeoyboJKsRo?si=zrxPR0mSXTIWKngi",
        provider: "youtube",
        title: "Lior Iliaev",
        poster: "/media/lior-iliaev.jpg",
      },
    ],
    parent: "clients",
    excerpt: "Directed by Lior Iliaev\nShot/Edited by Aidan Wedge",
    displayDate: "November 2024 - July 2025",
    cover: "/media/lior-iliaev.jpg",
  },
  {
    id: "H2603364843",
    slug: "first-class-fest",
    title: "First Class Fest",
    type: "video",
    category: "Collaboration",
    sourceUrl: "https://aidanwedge.com/first-class-fest",
    blocks: [
      {
        type: "video",
        src: "https://www.youtube.com/embed/3SSYJNQXaN8?si=H81i9GRfwbu6pq_Y",
        provider: "youtube",
        title: "First Class Fest",
        poster: "/media/first-class-fest.jpg",
      },
      {
        type: "paragraph",
        text: "October 2024",
      },
    ],
    media: [
      {
        type: "video",
        src: "https://www.youtube.com/embed/3SSYJNQXaN8?si=H81i9GRfwbu6pq_Y",
        provider: "youtube",
        title: "First Class Fest",
        poster: "/media/first-class-fest.jpg",
      },
    ],
    parent: "clients",
    excerpt: "October 2024",
    displayDate: "October 2024",
    cover: "/media/first-class-fest.jpg",
  },
  {
    id: "Z3954145852",
    slug: "render",
    title: "Render",
    type: "mixed-media",
    category: "Video",
    sourceUrl: "https://aidanwedge.com/render",
    blocks: [
      {
        type: "video",
        src: "https://freight.cargo.site/original/i/H2926119502589755442703043684546/ceru.mp4",
        provider: "file",
        title: "ceru.mp4",
      },
      {
        type: "video",
        src: "https://freight.cargo.site/original/i/F2926118899159863303516191221954/without.mov",
        provider: "file",
        title: "without.mov",
      },
      {
        type: "video",
        src: "https://freight.cargo.site/original/i/C2926114712745082751428290177218/tk1.mov",
        provider: "file",
        title: "tk1.mov",
      },
      {
        type: "video",
        src: "https://freight.cargo.site/original/i/N2926127742713439680612331448514/test3_1.mp4",
        provider: "file",
        title: "test3_1.mp4",
      },
      {
        type: "video",
        src: "https://freight.cargo.site/original/i/Y2926121680190999855968192850114/lockedin22.mp4",
        provider: "file",
        title: "lockedin22.mp4",
        poster:
          "https://freight.cargo.site/w/1000/i/C2926121684359964016626551515330/lockedin22.jpg",
      },
      {
        type: "video",
        src: "https://freight.cargo.site/original/i/D2926124370667069750580005595330/color.mov",
        provider: "file",
        title: "color.mov",
      },
      {
        type: "video",
        src: "https://freight.cargo.site/original/i/H2926108440354035600190582843586/test-1.mov",
        provider: "file",
        title: "test-1.mov",
      },
      {
        type: "video",
        src: "https://freight.cargo.site/original/i/M2926111777167124349437665110210/terminal-1.mov",
        provider: "file",
        title: "terminal-1.mov",
        poster:
          "https://freight.cargo.site/w/1000/i/Y2926111779952582704567807404226/terminal-1.jpg",
      },
    ],
    media: [
      {
        type: "video",
        src: "https://freight.cargo.site/original/i/H2926119502589755442703043684546/ceru.mp4",
        provider: "file",
        title: "ceru.mp4",
      },
      {
        type: "video",
        src: "https://freight.cargo.site/original/i/F2926118899159863303516191221954/without.mov",
        provider: "file",
        title: "without.mov",
      },
      {
        type: "video",
        src: "https://freight.cargo.site/original/i/C2926114712745082751428290177218/tk1.mov",
        provider: "file",
        title: "tk1.mov",
      },
      {
        type: "video",
        src: "https://freight.cargo.site/original/i/N2926127742713439680612331448514/test3_1.mp4",
        provider: "file",
        title: "test3_1.mp4",
      },
      {
        type: "video",
        src: "https://freight.cargo.site/original/i/Y2926121680190999855968192850114/lockedin22.mp4",
        provider: "file",
        title: "lockedin22.mp4",
        poster:
          "https://freight.cargo.site/w/1000/i/C2926121684359964016626551515330/lockedin22.jpg",
      },
      {
        type: "video",
        src: "https://freight.cargo.site/original/i/D2926124370667069750580005595330/color.mov",
        provider: "file",
        title: "color.mov",
      },
      {
        type: "video",
        src: "https://freight.cargo.site/original/i/H2926108440354035600190582843586/test-1.mov",
        provider: "file",
        title: "test-1.mov",
      },
      {
        type: "video",
        src: "https://freight.cargo.site/original/i/M2926111777167124349437665110210/terminal-1.mov",
        provider: "file",
        title: "terminal-1.mov",
        poster:
          "https://freight.cargo.site/w/1000/i/Y2926111779952582704567807404226/terminal-1.jpg",
      },
    ],
  },
];

export const collections = projects.filter(
  (project) => project.type === "collection",
);

export const legacyAliases: Record<string, string> = {
  retrospective: "retrospective",
  "retrospective-1": "retrospective",
  "the-gift-of-fire": "the-gift-of-fire",
  "the-gift-of-fire-1": "the-gift-of-fire",
  "the-divine-punishment": "the-divine-punishment",
  "the-divine-punishment-1": "the-divine-punishment",
  "pandora’s-box": "pandoras-box",
  "pandora’s-box-1": "pandoras-box",
  "the-release-of-evil": "the-release-of-evil",
  "the-release-of-evil-1": "the-release-of-evil",
  "the-allegory-of-the-cave": "the-allegory-of-the-cave",
  "the-allegory-of-the-cave-1": "the-allegory-of-the-cave",
  "as-above,-so-below-(good-evil)": "as-above-so-below",
  "as-above,-so-below": "as-above-so-below",
  "the-last-real-rockstar": "the-last-real-rockstar",
  "other-side-of-embarrassment": "other-side-of-embarrassment",
  "the-want-to-be-wanted": "the-want-to-be-wanted",
  "copy-paste-consume": "copy-paste-consume",
  "burger-music-stifles": "burger-music-stifles",
  "the-over-optimization-of-everything": "the-over-optimization-of-everything",
  "the-future-of-art-metaphysics": "the-future-of-art-metaphysics",
  "monoculture-exists,-and-always-will": "monoculture-exists-and-always-will",
  "trailers-1": "rollout",
  trailers: "rollout",
  writings: "scripture",
  people: "clients",
};

export const homePhotos = [
  {
    src: "/media/original-home-1.jpg",
    alt: "IMG_2032.png",
    sourceUrl:
      "https://freight.cargo.site/w/1600/i/L3086624869297390052368307480770/IMG_2032.png",
  },
  {
    src: "/media/original-home-2.jpg",
    alt: "IMG_3551.png",
    sourceUrl:
      "https://freight.cargo.site/w/1600/i/Q3086624869315836796442017032386/IMG_3551.png",
  },
  {
    src: "/media/original-home-3.jpg",
    alt: "IMG_5309.png",
    sourceUrl:
      "https://freight.cargo.site/w/1600/i/U3086624869352730284589436135618/IMG_5309.png",
  },
  {
    src: "/media/original-home-4.jpg",
    alt: "IMG_5675.png",
    sourceUrl:
      "https://freight.cargo.site/w/1600/i/A3086624869371177028663145687234/IMG_5675.png",
  },
  {
    src: "/media/original-home-5.jpg",
    alt: "IMG_3627.png",
    sourceUrl:
      "https://freight.cargo.site/w/1600/i/T3086624869334283540515726584002/IMG_3627.png",
  },
];

export function getProject(slug: string) {
  return projects.find(
    (project) => project.slug === (legacyAliases[slug] ?? slug),
  );
}
