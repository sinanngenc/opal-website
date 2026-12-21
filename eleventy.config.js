import { load as yamlLoad } from "js-yaml";

export default function (eleventyConfig) {
  // Data files can be written in YAML (src/_data/*.yml)
  eleventyConfig.addDataExtension("yml,yaml", (contents) => yamlLoad(contents));

  // Copy images, icons and the stylesheet as they are
  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });
  eleventyConfig.addPassthroughCopy({ "src/CNAME": "CNAME" });

  // Sitenin tam adresi. Alan adı değişirse (ör. opal.agu.edu.tr) sadece bu satırı değiştirin.
  eleventyConfig.addGlobalData("siteUrl", "https://opalphotonics.org");

  // Her derlemede değişen bilgiler: footer yılı ve CSS önbellek numarası
  const now = new Date();
  eleventyConfig.addGlobalData("build", { year: now.getFullYear(), v: now.getTime() });

  // Pick the right language from a { tr: "...", en: "..." } object (or return plain strings unchanged)
  eleventyConfig.addFilter("t", (value, lang) => {
    if (value && typeof value === "object" && !Array.isArray(value)) return value[lang] ?? value.en ?? "";
    return value ?? "";
  });

  // Initials from a full name: first letter of the first word + first letter of the last word
  eleventyConfig.addFilter("initials", (name) => {
    const parts = String(name).trim().split(/\s+/);
    const first = parts[0] || "";
    const last = parts.length > 1 ? parts[parts.length - 1] : "";
    return (first.charAt(0) + last.charAt(0)).toLocaleUpperCase("tr");
  });

  // Sort people by surname (Turkish alphabet), then by first name
  eleventyConfig.addFilter("bySurname", (people) => {
    const key = (p) => {
      const parts = String(p.name).trim().split(/\s+/);
      return [parts[parts.length - 1], parts.slice(0, -1).join(" ")];
    };
    return [...(people || [])].sort((a, b) => {
      const [la, fa] = key(a);
      const [lb, fb] = key(b);
      return la.localeCompare(lb, "tr") || fa.localeCompare(fb, "tr");
    });
  });

  // Newest publications first
  eleventyConfig.addFilter("byYearDesc", (items) =>
    [...(items || [])].sort((a, b) => (b.year || 0) - (a.year || 0))
  );

  // Keep only publications of one type (article, chapter, conference)
  eleventyConfig.addFilter("ofType", (items, type) =>
    (items || []).filter((p) => (p.type || "article") === type)
  );

  // Build an e-mail link with a subject line
  eleventyConfig.addFilter("mailto", (address, subject) =>
    `mailto:${address}${subject ? "?subject=" + encodeURIComponent(subject) : ""}`
  );

  return {
    dir: { input: "src", includes: "_includes", data: "_data", output: "_site" },
    templateFormats: ["njk"],
    htmlTemplateEngine: "njk",
  };
}
