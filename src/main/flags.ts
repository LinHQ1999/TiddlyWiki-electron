import { app } from "electron";
import { debug } from "electron-log";

/**
 * Linux 下的 Chromium 启动参数，参考 Arch Wiki：
 * - Chromium#Hardware video acceleration
 * - Chromium#Native Wayland support
 *
 * 必须在 app ready 之前调用。
 */
export function applyLinuxFlags() {
  if (process.platform !== "linux") return;

  /**
   * Arch Wiki 要求 --enable-features 只能出现一次，
   * 因此先取用户已有的值再合并。
   */
  const features = app.commandLine
    .getSwitchValue("enable-features")
    .split(",")
    .map((feature) => feature.trim())
    .filter(Boolean);

  const linuxFeatures = [
    // Wayland + GL 下的 VA-API 硬件解码 / 零拷贝 / 编码
    "AcceleratedVideoDecodeLinuxGL",
    "AcceleratedVideoDecodeLinuxZeroCopyGL",
    "AcceleratedVideoEncoder",
  ];

  for (const feature of linuxFeatures) {
    if (!features.includes(feature)) features.push(feature);
  }

  app.commandLine.appendSwitch("enable-features", features.join(","));

  // 原生 Wayland；已显式指定 ozone 平台时不覆盖
  if (
    !app.commandLine.hasSwitch("ozone-platform") &&
    !app.commandLine.hasSwitch("ozone-platform-hint")
  ) {
    app.commandLine.appendSwitch("ozone-platform-hint", "auto");
  }

  // GTK4 输入法模块，用于修复 Wayland 下输入法无法使用的问题
  if (!app.commandLine.hasSwitch("gtk-version")) {
    app.commandLine.appendSwitch("gtk-version", "4");
  }

  // 关闭 GPU 光栅化，避免部分驱动下渲染异常
  if (!app.commandLine.hasSwitch("disable-gpu-rasterization")) {
    app.commandLine.appendSwitch("disable-gpu-rasterization");
  }

  debug(`Linux 启动参数：enable-features=${features.join(",")}`);
}
