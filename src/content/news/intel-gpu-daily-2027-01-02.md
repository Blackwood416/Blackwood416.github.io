---
title: "Intel GPU 技术生态日报 (2027-01-02)"
description: "inferzero 修复 MoE 模型专家错配与内存不足问题；Arc B580 驱动在 DXVK 下 Vulkan 内存类型位变化引发问题"
pubDate: "2027-01-02T08:30:00.000Z"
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

- <span class="news-badge news-badge--released">Released</span> **inferzero 修复 MoE 模型专家错配与内存不足问题** [详情 →](#inferzero)
- <span class="news-badge news-badge--issue">Issue</span> **Arc B580 驱动在 DXVK 下 Vulkan 内存类型位变化引发问题** [详情 →](#igcit-问题追踪)

## 编译器与加速库

### inferzero

- **修复 MoE 模型专家错配与内存不足问题**：该版本修复了混合专家模型的两个问题：一是内存不足可能导致模型使用错误的专家而不报错，二是修复了 Qwen4 的加速问题。修复方式是通过代码审查发现根因，属于真正的 bug 修复。 [2027.01.02.01](https://github.com/rizagp/inferzero/releases/tag/2027.01.02.01)

  > **影响：** 使用 inferzero 运行 MoE 模型的用户应更新到该版本，以避免潜在的错误计算。

## 社区反馈

### IGCIT 问题追踪

- **Arc B580 驱动在 DXVK 下 Vulkan 内存类型位变化**：报告者发现 Arc B580 在运行 eurotrucks2.exe 时，从 DXVK 切换到 dxvk 后，Vulkan 的 memoryTypeBits 从 0x11 变为 0x1D。报告者认为这是驱动行为变化，但尚未确认根因。 [#1707](https://github.com/IGCIT/Intel-GPU-Community-Issue-Tracker-IGCIT/issues/1707)

  > **影响：** 使用 Arc B580 并依赖 DXVK 的用户可能遇到兼容性问题，需要关注驱动更新。

- **Windows Terminal 在 D3D11CreateDevice 时崩溃**：报告者称 WindowsTerminal.exe 在 igd10um64xe.dll 中调用 D3D11CreateDevice 时崩溃，错误码为 0xc0000005 或 0xc0000008。报告者认为这是驱动问题，但尚未确认根因。 [#1705](https://github.com/IGCIT/Intel-GPU-Community-Issue-Tracker-IGCIT/issues/1705)

  > **影响：** 使用 Intel 显卡并运行 Windows Terminal 的用户可能遇到崩溃，建议关注驱动更新。

### 开源新项目雷达

<details class="news-minor">
<summary>3 项小改动</summary>

- OpenArc：面向 Intel 设备的推理引擎：OpenArc：面向 Intel 设备的推理引擎 [SearchSavior/OpenArc](https://github.com/SearchSavior/OpenArc)
- intel-arc-pro-fan-control：Arc Pro 风扇控制工具：intel-arc-pro-fan-control：Arc Pro 风扇控制工具 [exzile/intel-arc-pro-fan-control](https://github.com/exzile/intel-arc-pro-fan-control)
- ParRes/Kernels：并行平台探索程序集：ParRes/Kernels：并行平台探索程序集 [ParRes/Kernels](https://github.com/ParRes/Kernels)

</details>
