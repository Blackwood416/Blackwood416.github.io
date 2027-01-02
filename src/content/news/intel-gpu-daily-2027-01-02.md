---
title: "Intel GPU 技术生态日报 (2027-01-02)"
description: "inferzero 修复 MoE 模型专家错配与内存不足问题"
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

## 编译器与加速库

### inferzero

- **修复 MoE 模型专家错配与内存不足**：该版本修复了混合专家模型的两个问题：一是内存短缺可能导致模型使用错误的专家进行计算而不报错，二是修复了 Qwen4 的更快推理。修复通过代码审查发现，属于真正的 bug 修复。 [2027.01.02.01](https://github.com/rizagp/inferzero/releases/tag/2027.01.02.01)

  > **影响：** 使用 inferzero 运行 MoE 模型的用户应更新到该版本，以避免专家错配和内存不足问题。

## 社区反馈

### 开源新项目雷达

<details class="news-minor">
<summary>2 项小改动</summary>

- NoExcuse-FG 支持 Intel Arc 多帧生成：NoExcuse-FG 支持 Intel Arc 多帧生成 [versodv/NoExcuse-FG](https://github.com/versodv/NoExcuse-FG)
- Phoenix 提供存储到 xPU 的直接数据通道：Phoenix 提供存储到 xPU 的直接数据通道 [xPU-IO/Phoenix](https://github.com/xPU-IO/Phoenix)

</details>

### IGCIT 问题追踪

- **Windows Terminal 在 D3D11CreateDevice 时崩溃**：报告者称 Windows Terminal 在 igd10um64xe.dll 中调用 D3D11CreateDevice 时崩溃，错误码为 0xc0000005 或 0xc0000008，发生在 RtlEnterCriticalSection。报告者认为可能与 Intel 驱动有关，但未提供根因。 [#1705](https://github.com/IGCIT/Intel-GPU-Community-Issue-Tracker-IGCIT/issues/1705)

  > **影响：** 使用 Intel 显卡的 Windows Terminal 用户可能遇到崩溃，需关注驱动更新。
