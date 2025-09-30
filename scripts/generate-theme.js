const fs = require("fs");
const theme = require("../theme.json"); // your theme.json

let css = "@theme {\n";

// Generate colors
if (theme.colors) {
  for (const [colorName, value] of Object.entries(theme.colors)) {
    if (typeof value === "object") {
      // if color has shades
      for (const [shade, hex] of Object.entries(value)) {
        css += `  --color-${colorName}-${shade}: ${hex};\n`;
      }
    } else {
      css += `  --color-${colorName}: ${value};\n`;
    }
  }
}

// Generate fonts
if (theme.font) {
  for (const [key, value] of Object.entries(theme.font)) {
    css += `  --font-${key}: ${value};\n`;
  }
}

// Generate radius
if (theme.radius) {
  for (const [key, value] of Object.entries(theme.radius)) {
    css += `  --radius-${key}: ${value};\n`;
  }
}

css += "}\n";

// Write to theme.css
fs.writeFileSync("app/theme.css", css);
console.log("✅ theme.css generated!");
