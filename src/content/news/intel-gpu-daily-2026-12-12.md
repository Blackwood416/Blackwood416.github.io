---
title: "Intel GPU 技术生态日报 (2026-12-12)"
description: "XPU median 修复并列值竞态，确保确定性输出；polygamma 改用 opmath 计算，避免 fp16 溢出"
pubDate: "2026-12-12T08:30:00.000Z"
tags:
  - Intel
  - GPU
  - Arc
  - oneAPI
  - XPU
  - 日报
categories:
  - 技术日报
  - 显卡
draft: false
---

## 核心速览

- <span class="news-badge news-badge--merged">Merged</span> **XPU median 修复并列值竞态，确保确定性输出** [详情 →](#torch-xpu-ops)
- <span class="news-badge news-badge--merged">Merged</span> **polygamma 改用 opmath 计算，避免 fp16 溢出** [详情 →](#torch-xpu-ops)

## 主流框架与上游集成

### llama.cpp SYCL

<details class="news-minor">
<summary>1 项小改动</summary>

- OpenVINO 后端更新至 2026.5.1 并修复 CI：OpenVINO 后端更新至 2026.5.1 并修复 CI [PR #34374](https://github.com/ggml-org/llama.cpp/pull/34374)

</details>

## 编译器与加速库

### torch-xpu-ops

- **修复 median 并列值竞态，保证确定性**：在 gather_median_kernel_func 中，多个 work-item 找到等于中位数的元素时直接写入全局内存，未做同步，导致并列值顺序不确定。修复通过同步机制确保写入顺序一致，使结果确定。 [PR #6196](https://github.com/intel/torch-xpu-ops/pull/6196)

  > **影响：** 使用 XPU 后端且依赖 median 确定性的用户将受益，无需额外操作。

- **polygamma 改用 opmath 避免 fp16 溢出**：calc_polygamma 在乘以 n! 前将 zeta 结果舍入到 fp16，导致 n=4 时溢出为 inf。修复改为在 opmath 精度下计算，避免中间舍入，结果正确。 [PR #6585](https://github.com/intel/torch-xpu-ops/pull/6585)

  > **影响：** 使用 XPU 且调用 polygamma 的用户将获得正确结果，不再出现 inf。

### oneDNN

<details class="news-minor">
<summary>1 项小改动</summary>

- oneDNN 发布 v3.15-rc 候选版：oneDNN 发布 v3.15-rc 候选版 [v3.15-rc](https://github.com/uxlfoundation/oneDNN/releases/tag/v3.15-rc)

</details>

## 驱动、内核与图形栈

### Linux 图形栈

<details class="news-minor">
<summary>1 项小改动</summary>

- Intel 开源纹理集神经压缩 TSNC：Intel 开源纹理集神经压缩 TSNC [Phoronix](https://www.phoronix.com/news/Intel-Texture-Set-Neural-TSNC)

</details>

## 社区反馈

### IGCIT 问题追踪

- **驱动配置错误导致生化危机6卡顿**：报告者认为 igd9trinity32.dll 的 profile 正则匹配了 RE6.exe 而非实际可执行文件 BH6.exe，导致过场动画 1 FPS 卡顿 30-75 秒。属于驱动配置问题，根因未确认。 [#1661](https://github.com/IGCIT/Intel-GPU-Community-Issue-Tracker-IGCIT/issues/1661)

  > **影响：** 受影响的生化危机6玩家可尝试手动调整驱动配置或等待修复。
