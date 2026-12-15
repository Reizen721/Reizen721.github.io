---
title: Kaggle学习记录
date: 2026-11-18 14:30:00
updated: 2026-11-18 14:30:00
categories:
  - Kaggle 竞赛
tags:
  - Kaggle
  - 机器学习
  - 特征工程
  - 集成学习
  - NLP
  - 时间序列
cover: /img/cover-kaggle.jpg
top_img: /img/cover-kaggle.jpg
sticky: 10
description: 记录最近在 Kaggle 上做的 4 个 Getting Started 入门比赛（Disaster Tweets、House Prices、Spaceship Titanic、Store Sales）的思路、踩坑过程以及最终提交成绩，附上在线 Notebook 和代码仓库。
---

## 前言

最近花了点时间把 Kaggle 上的几个经典 Getting Started 比赛过了一遍，主要涵盖了 NLP 文本分类、表格回归、表格二分类以及时间序列预测这四个常见方向。这几个比赛虽然是入门向的，但真要往上刷分，数据清洗和特征工程里还是有不少细节值得琢磨的。

代码和整理好的 Notebook 我都放到了 GitHub 和 Kaggle 上，方便后面自己回顾参考：

- **GitHub 仓库**：[Reizen721/kaggle-competitions](https://github.com/Reizen721/kaggle-competitions)
- **Kaggle 主页**：[@davidzwang](https://www.kaggle.com/davidzwang)

---

## 比赛成绩与 Notebook 汇总

| 竞赛名称 | 任务类型 | 评估指标 | 最终得分 | Leaderboard 排名 | Kaggle Notebook | 源码 |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: |
| [NLP Disaster Tweets](https://www.kaggle.com/competitions/nlp-getting-started) | 文本分类 / NLP | F1-Score | **0.84431** | 66 / 602 | [Notebook 链接](https://www.kaggle.com/code/davidzwang/nlp-disaster-tweets-ensemble-denoised) | [源码目录](https://github.com/Reizen721/kaggle-competitions/tree/main/kaggle-nlp-disaster) |
| [House Prices](https://www.kaggle.com/competitions/house-prices-advanced-regression-techniques) | 表格回归 | RMSLE | **0.12047** | 650 / 4,929 | [Notebook 链接](https://www.kaggle.com/code/davidzwang/house-prices-slsqp-stacking-regression) | [源码目录](https://github.com/Reizen721/kaggle-competitions/tree/main/kaggle-house-prices) |
| [Spaceship Titanic](https://www.kaggle.com/competitions/spaceship-titanic) | 表格二分类 | Accuracy | **0.80734** | 504 / 2,168 | [Notebook 链接](https://www.kaggle.com/code/davidzwang/spaceship-titanic-calibrated-trio-ensemble) | [源码目录](https://github.com/Reizen721/kaggle-competitions/tree/main/kaggle-spaceship-titanic) |
| [Store Sales Forecasting](https://www.kaggle.com/competitions/store-sales-time-series-forecasting) | 时间序列预测 | RMSLE | **0.44282** | 349 / 666 | [Notebook 链接](https://www.kaggle.com/code/davidzwang/store-sales-forecasting-histgbm-ensemble) | [源码目录](https://github.com/Reizen721/kaggle-competitions/tree/main/kaggle-store-sales) |

---

## 四个比赛的做法记录

### 1. NLP Disaster Tweets

**任务**：判断一条推文是在描述真实的灾难事件，还是只是用灾难相关的词汇做比喻（比如 `"that party was a bomb"` 这种）。

**方案思路**：

- 看数据时我发现训练集里有一些一模一样的推文，但标签居然是矛盾的，估计是人工标注时的噪声。所以我先按文本分组做了一遍多数表决，把冲突标签先清洗统一了。
- 在特征上，我考虑推文里有很多拼写不规范和缩写，单纯做词级别的切分可能会漏掉信息，所以把词级别（1–3 gram）和字符级别（3–5 gram）的 TF-IDF 拼在了一起，另外加上了文本长度、感叹号数量、大写字母比例以及 URL / `@用户` 的统计特征。
- 模型部分我用了 5 折交叉验证，把 Logistic Regression、RidgeClassifier、Complement Naive Bayes 和 SGDClassifier 做了平均融合，然后在验证集上搜索最佳分类阈值，最后对测试集里和训练集完全重合的句子直接用训练标签覆写，最终分数到了 **0.84431**（排名 **66 / 602**）。

### 2. House Prices

**任务**：根据 79 个房屋属性特征（结构、地段、装修质量等）来预测房价。

**方案思路**：

- 我先参考数据集作者 Dean De Cock 的说明，把训练集里那两套居住面积大于 4000 平方英尺但价格异常便宜的离群样本（Id 524 和 1299）剔除了，不然线性模型和树模型都会被拉偏。
- 缺失值处理上我考虑得比较细：像泳池、车库、地下室这些字段的缺失其实代表“没有该设施”，不能用众数去填，而是统一设为 `'None'` 或 `0`；另外我注意到测试集里 `IDOTRR` 社区有几条记录缺了 `MSZoning`，如果按全局众数填 `RL` 会高估房价，所以改成了按该社区实际的 `RM` 填补。
- 之后我把不同社区的中位数房价分了 6 个档位做成 `Neighborhood_Tier`，又构造了总面积 `TotalSF`、总卫生间数以及品质与面积的乘积项。模型上我用 10 折交叉验证训练了 CatBoost、GBR、Ridge、Lasso 和 ElasticNet，最后用 SLSQP 求解非负权重做 Stacking 融合，拿到了 **0.12047** 的成绩（排名 **650 / 4,929**）。

### 3. Spaceship Titanic

**任务**：预测宇宙飞船碰撞事故中哪些乘客被传送到了异次元。

**方案思路**：

- 在做 EDA 的时候，我发现数据里藏着不少硬性的逻辑关系：比如处于冷冻休眠（`CryoSleep == True`）或者年龄 ≤ 12 岁的乘客，在船上的所有消费项目肯定都是 0；反过来只要有消费，就不可能处于休眠状态；还有 A/B/C/T 甲板的乘客基本都来自 Europa。我先用这些规则把能推出来的缺失值尽量补全。
- 特征方面，我把 `Cabin` 拆成了甲板、房间号和左右舷侧，同时根据 `PassengerId` 前缀的编号和姓氏统计了同行人数和家族规模。
- 模型上我考虑单模型在表格数据上容易过拟合，所以用 10 折分层抽样训练了 CatBoost、XGBoost 和 HistGradientBoosting 三个模型做加权平均。提交前我根据训练集与测试集的传送比例先验（约 50.36%）微调了分类阈值，最终准确率 **0.80734**（排名 **504 / 2,168**）。

### 4. Store Sales Forecasting

**任务**：结合油价、节假日和门店信息，预测厄瓜多尔 54 家连锁超市 33 个品类未来 16 天的日销售额（一共 28,512 条预测序列）。

**方案思路**：

- 这题的数据比较大（三百多万行），本地跑全量数据直接爆内存了。我考虑太早之前的年份宏观环境差异很大，还有新开门店的零值噪声，所以只截取了 2017 年的数据来做训练，并把所有数值列压缩成了 `float32` 和 `int16`。
- 业务特征上，我把原油价格做了线性插值并算了 7 天均值；节假日表剔除了调休转移的日期后，分别按国家、省、市三级去匹配对应门店；另外厄瓜多尔发薪日是在每月 15 号和月底，我专门加了发薪日标记来捕捉客流高峰。同时我发现有 53 个门店-品类组合历史上从来没卖出去过一件商品，在预测结果里直接把对应的 848 条数据置零。
- 因为测试集要一次往后预测 16 天，为了防止数据穿越，所有销售额滞后特征我只敢取 ≥ 16 天以前的值（比如 `lag_16` 到 `lag_28`）。最后训练了两个不同参数的 HistGradientBoosting 模型做融合，提交拿到了 **0.44282**（排名 **349 / 666**）。中间提交第一版时还踩过一次坑：排序算完滞后特征忘了按原始 `id` 对齐回去，直接交上去得分变成了 3.5，排查对齐之后才恢复正常。

---

## 小结

做完这四个比赛最大的感受是，很多时候调参带来的提升远不如把数据里的业务逻辑和脏数据搞清楚来得实在。后面打算继续看看图像（CV）或者更复杂一些的推荐系统赛题。
