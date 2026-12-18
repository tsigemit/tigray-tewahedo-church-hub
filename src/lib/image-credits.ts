import fasika from "@/assets/fasika-addis-church.jpg.asset.json";
import gena from "@/assets/gena-lalibela-vigil.jpg.asset.json";
import timkat from "@/assets/timkat-gondar-procession.jpg.asset.json";

// Attribution the licences of stock event pictures require, keyed by picture address.
const CREDITS: Record<string, { text: string; href: string }> = {
  [gena.url]: {
    text: "Tanjagari / Wikimedia Commons, CC BY-SA 4.0",
    href: "https://commons.wikimedia.org/wiki/File:Christmas_Vigil_Lalibela.jpg",
  },
  [timkat.url]: {
    text: "Brian Dell / Wikimedia Commons, CC0",
    href: "https://commons.wikimedia.org/wiki/File:Gondar_procession.JPG",
  },
  [fasika.url]: {
    text: "Fayçal Rezkallah / Wikimedia Commons, CC BY-SA 4.0",
    href: "https://commons.wikimedia.org/wiki/File:Easter_In_Addis_01.jpg",
  },
};

export function imageCredit(url: string | null) {
  return url ? CREDITS[url] : undefined;
}
