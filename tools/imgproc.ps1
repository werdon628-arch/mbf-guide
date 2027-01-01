param([string]$Root = (Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)))
$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.Drawing
$code = @"
using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;

public static class ImgProc {
  public static void Make(string src, string dst, int cx, int cy, int cw, int ch, int tw, int th, double bright, double contrast, double grain, int seed, int quality) {
    using (Image img = Image.FromFile(src)) {
      using (Bitmap bmp = new Bitmap(tw, th, PixelFormat.Format24bppRgb)) {
        using (Graphics g = Graphics.FromImage(bmp)) {
          g.InterpolationMode = InterpolationMode.HighQualityBicubic;
          g.PixelOffsetMode = PixelOffsetMode.HighQuality;
          g.SmoothingMode = SmoothingMode.HighQuality;
          g.CompositingQuality = CompositingQuality.HighQuality;
          Rectangle srcRect = new Rectangle(cx, cy, cw, ch);
          Rectangle dstRect = new Rectangle(0, 0, tw, th);
          g.DrawImage(img, dstRect, srcRect, GraphicsUnit.Pixel);
        }
        Rectangle rect = new Rectangle(0, 0, tw, th);
        BitmapData bd = bmp.LockBits(rect, ImageLockMode.ReadWrite, PixelFormat.Format24bppRgb);
        int stride = bd.Stride;
        byte[] buf = new byte[stride * th];
        Marshal.Copy(bd.Scan0, buf, 0, buf.Length);
        uint rng = (uint)(seed * 2654435761u) | 1u;
        for (int y = 0; y < th; y++) {
          int row = y * stride;
          for (int x = 0; x < tw; x++) {
            int i = row + x * 3;
            double b0 = buf[i], g0 = buf[i + 1], r0 = buf[i + 2];
            double l = 0.2126 * r0 + 0.7152 * g0 + 0.0722 * b0;
            l = l + bright;
            l = 128.0 + (l - 128.0) * contrast;
            rng ^= rng << 13; rng ^= rng >> 17; rng ^= rng << 5;
            double n1 = (rng & 1023) / 1023.0;
            rng ^= rng << 13; rng ^= rng >> 17; rng ^= rng << 5;
            double n2 = (rng & 1023) / 1023.0;
            l += (n1 + n2 - 1.0) * grain;
            if (l < 0) l = 0; if (l > 255) l = 255;
            byte v = (byte)Math.Round(l);
            buf[i] = v; buf[i + 1] = v; buf[i + 2] = v;
          }
        }
        Marshal.Copy(buf, 0, bd.Scan0, buf.Length);
        bmp.UnlockBits(bd);
        ImageCodecInfo enc = null;
        foreach (ImageCodecInfo c in ImageCodecInfo.GetImageEncoders()) { if (c.MimeType == "image/jpeg") enc = c; }
        EncoderParameters ep = new EncoderParameters(1);
        ep.Param[0] = new EncoderParameter(Encoder.Quality, (long)quality);
        bmp.Save(dst, enc, ep);
      }
    }
  }
}
"@
Add-Type -ReferencedAssemblies "System.Drawing" -TypeDefinition $code

$img = Join-Path $Root "assets\img"
$out = Join-Path $Root "assets\img\swiss"
$achOut = Join-Path $out "ach"
New-Item -ItemType Directory -Force -Path $achOut | Out-Null

function J([string]$src, [string]$dst, [int]$cx, [int]$cy, [int]$cw, [int]$ch, [int]$tw, [int]$th, [double]$bright, [double]$contrast, [double]$grain, [int]$seed, [int]$q = 84) {
  [ImgProc]::Make($src, $dst, $cx, $cy, $cw, $ch, $tw, $th, $bright, $contrast, $grain, $seed, $q)
  $len = (Get-Item -LiteralPath $dst).Length
  Write-Output ("{0}  ({1:N0} KB)" -f (Split-Path $dst -Leaf), ($len / 1KB))
}

# Большие плашки из фонового арта игры (1438x810)
J "$img\page_bg.jpg" "$out\hero-wide.jpg"      0   0   1438 810 1680 946 0  1.06 15 11 86
J "$img\page_bg.jpg" "$out\plate-bridge.jpg" 470  60   960 720 1000 750 0  1.08 14 12 84
J "$img\page_bg.jpg" "$out\plate-dish.jpg"     0 180   720 540  960 720 0  1.08 14 13 84

# Персонажи: официальные кадры 1920x1080, активная зона 4:3 (x=240..1680)
J "$img\hi\char-fairy.jpg"    "$out\char-fairy.jpg"    240 0 1440 1080 900 675 10 1.08 12 51
J "$img\hi\char-maiden.jpg"   "$out\char-maiden.jpg"   240 0 1440 1080 900 675 20 1.10 12 52
J "$img\hi\char-oldman.jpg"   "$out\char-oldman.jpg"   240 0 1440 1080 900 675 6  1.12 12 53
J "$img\hi\char-mechanic.jpg" "$out\char-mechanic.jpg" 240 0 1440 1080 900 675 6  1.19 12 54
# Ребёнок: кадр из официального трейлера (Reveal), вставка 4:3 внутри кадра 1920x1080
J "$img\hi\char-child.jpg"    "$out\char-child.jpg"    332 308 904 678 900 675 10 1.10 12 57
J "$img\hi\char-couple.jpg"   "$out\char-couple.jpg"   240 0 1440 1080 900 675 24 1.20 12 55
J "$img\hi\char-morr.jpg"     "$out\char-morr.jpg"     240 0 1440 1080 900 675 0  1.10 12 56

# Каналы (4:3), только кадры без людей
J "$img\scenes\shot2.jpg"  "$out\ch-01.jpg" 0 0 450 338 900 675 0  1.16 13 21
J "$img\scenes\shot10.jpg" "$out\ch-02.jpg" 0 0 450 338 900 675 42 1.18 11 22
J "$img\scenes\shot9.jpg"  "$out\ch-03.jpg" 60 110 310 233 900 675 10 1.12 13 23
J "$img\scenes\shot6.jpg"  "$out\ch-04.jpg" 0 0 450 338 900 675 0  1.12 13 24
J "$img\scenes\shot4.jpg"  "$out\ch-05.jpg" 0 0 450 338 900 675 28 1.2 11 25
J "$img\scenes\shot12.jpg" "$out\ch-06.jpg" 0 0 450 338 900 675 0  1.12 14 26
J "$img\scenes\shot7.jpg"  "$out\ch-07.jpg" 0 0 450 338 900 675 0  1.10 12 27
J "$img\scenes\shot11.jpg" "$out\ch-08.jpg" 0 0 450 338 900 675 0  1.14 13 28
J "$img\scenes\shot3.jpg"  "$out\ch-09.jpg" 0 0 450 338 900 675 0  1.18 13 29

# Галерея (4:3): 10 кадров без людей
J "$img\scenes\shot2.jpg"  "$out\g-01.jpg" 0 0 450 338 1000 750 0  1.16 13 31
J "$img\scenes\shot3.jpg"  "$out\g-02.jpg" 0 0 450 338 1000 750 0  1.18 13 32
J "$img\scenes\shot4.jpg"  "$out\g-03.jpg" 0 0 450 338 1000 750 14 1.18 12 33
J "$img\scenes\shot6.jpg"  "$out\g-04.jpg" 0 0 450 338 1000 750 0  1.12 13 34
J "$img\scenes\shot7.jpg"  "$out\g-05.jpg" 0 0 450 338 1000 750 0  1.10 12 35
J "$img\scenes\shot10.jpg" "$out\g-06.jpg" 0 0 450 338 1000 750 42 1.18 11 36
J "$img\scenes\shot11.jpg" "$out\g-07.jpg" 0 0 450 338 1000 750 0  1.14 13 37
J "$img\scenes\shot12.jpg" "$out\g-08.jpg" 0 0 450 338 1000 750 0  1.12 14 38
J "$img\scenes\shot14.jpg" "$out\g-09.jpg" 0 0 450 338 1000 750 10 1.14 13 39
J "$img\scenes\shot9.jpg"  "$out\g-10.jpg" 60 110 310 233 1000 750 10 1.12 13 40

# Часы (подсказки сообщества)
J "$img\clock1.jpg" "$out\clock1.jpg" 0 0 800 600 800 600 0 1.10 10 71 86
J "$img\clock2.jpg" "$out\clock2.jpg" 0 0 800 600 800 600 0 1.10 10 72 86
J "$img\clock3.jpg" "$out\clock3.jpg" 0 0 800 600 800 600 0 1.10 10 73 86

# Иконки достижений
for ($i = 1; $i -le 18; $i++) {
  $n = "ach{0:00}" -f $i
  J "$img\ach\$n.jpg" "$achOut\$n.jpg" 0 0 256 256 128 128 0 1.06 6 (100 + $i) 82
}
Write-Output "DONE"
