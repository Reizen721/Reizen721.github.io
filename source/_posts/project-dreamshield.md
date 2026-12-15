---
title: DreamShield（梦盾）：无感夜间睡眠守护方案
date: 2026-11-18 18:30:00
updated: 2026-11-18 18:30:00
categories:
  - 项目志
tags:
  - 物联网
  - 智能家居
  - 跨端应用
  - 开源项目
cover: /img/cover-dreamshield.jpg
top_img: /img/cover-dreamshield.jpg
description: 一套覆盖床头感知、环境调节与多端联动控制的夜间睡眠守护系统，希望在尽量不打扰睡眠的前提下，温和应对夜间踢被与室温变化。
---

## 缘起

夜间睡眠时，空调温度偏低或无意识踢被很容易导致着凉，而普通定时关机又常常让人半夜闷热醒来。**DreamShield（梦盾）** 是一套面向卧室场景的软硬件一体化尝试，目标是在不佩戴手环、不打扰休息的情况下，让房间环境更懂夜晚的冷暖变化。

---

## 核心体验

- **低侵入的床头感知**：结合床边环境温湿度与非接触式状态感知，持续观察睡眠期间的盖被与环境变化，避免强光或穿戴设备带来的束缚感。
- **温和联动与反馈**：当感知到持续异常或需要调节室温时，系统可以联动床头节点做出温和的环境调节，并支持按需复核以减少误判。
- **多端协同管理**：除了桌面端与网页控制台，项目还分别构建了原生的 Android 与 iOS / iPadOS 客户端，方便随时查看夜间记录与调整偏好设置。

---

## 项目地址

梦盾由服务端、床头控制固件及双端移动应用共同组成，相关开源仓库如下：

- **核心服务端与网关**：[Reizen721/dreamshield-server](https://github.com/Reizen721/dreamshield-server)
- **桌面端与综合包**：[Reizen721/dreamshield-sleep-guardian](https://github.com/Reizen721/dreamshield-sleep-guardian)
- **床头控制节点固件**：[Reizen721/dreamshield-freenove-firmware](https://github.com/Reizen721/dreamshield-freenove-firmware)
- **移动客户端**：[Android 版](https://github.com/Reizen721/dreamshield-android) · [iOS / iPadOS 版](https://github.com/Reizen721/dreamshield-ios)
