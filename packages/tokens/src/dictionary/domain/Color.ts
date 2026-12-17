import { z } from 'zod';

const schema = z.object({
  red: z.number().min(0).max(255),
  green: z.number().min(0).max(255),
  blue: z.number().min(0).max(255),
  alpha: z.number().min(0).max(1).default(1),
});

export class Color {
  constructor(private value: z.infer<typeof schema>) {
    schema.parse(value);
  }

  public static fromRGB(red: number, green: number, blue: number, alpha = 1) {
    return new Color({
      red,
      green,
      blue,
      alpha,
    });
  }

  public static fromHex(hex: string, alpha = 1) {
    const match = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex);

    if (!match) {
      throw new Error(
        `Failed to create Color; "${hex}" is not a hex color with six digits.`,
      );
    }

    const [red, green, blue] = match
      .slice(1)
      .map((part) => parseInt(part, 16)) as [number, number, number];

    return Color.fromRGB(red, green, blue, alpha);
  }

  /** Lightness from 0 to 1, chroma from 0, hue in degrees. Colors outside of sRGB are clipped. */
  public static fromOklch(
    lightness: number,
    chroma: number,
    hue: number,
    alpha = 1,
  ) {
    const radians = (hue * Math.PI) / 180;
    const a = chroma * Math.cos(radians);
    const b = chroma * Math.sin(radians);

    const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
    const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
    const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;

    const toChannel = (linear: number) => {
      const encoded =
        linear <= 0.0031308
          ? 12.92 * linear
          : 1.055 * linear ** (1 / 2.4) - 0.055;

      return Math.min(Math.max(encoded, 0), 1) * 255;
    };

    return Color.fromRGB(
      toChannel(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
      toChannel(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
      toChannel(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
      alpha,
    );
  }

  public toHex() {
    const toHex = (value: number) => {
      const hex = Math.round(value).toString(16);

      return hex.length === 1 ? '0' + hex : hex;
    };

    const hex = [
      toHex(this.value.red),
      toHex(this.value.green),
      toHex(this.value.blue),
    ].join('');

    const containsAlpha = this.value.alpha !== 1;
    return `#${hex}` + (containsAlpha ? toHex(this.value.alpha * 255) : '');
  }
}
