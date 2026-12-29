# 图解模型 · Graphic Translation

[**在线体验**](https://gingkoleaves.github.io/Graphic_Translation/) · [MIT License](LICENSE)

用可以逐步播放的架构图读懂模型。选一个例子，沿着高亮的箭头看数据从哪里来、经过哪些计算、最后变成什么，再切到训练页看模型怎样根据误差调整参数。

当前收录 **12 个交互式模型**。界面使用中文，保留论文中常见的英文术语和张量形状。项目使用原生 JavaScript、CSS 和 SVG，无需安装前端依赖、下载模型权重或配置 GPU。

## 本地运行

准备好 Git 和 Node.js（本项目使用 Node.js 24 验证），在终端运行以下命令。

```sh
git clone https://github.com/Gingkoleaves/Graphic_Translation.git
cd Graphic_Translation
npm run dev
```

打开 [http://127.0.0.1:5173](http://127.0.0.1:5173)。按 Ctrl+C 停止服务。端口被占用时可设置环境变量 `PORT`，例如在 PowerShell 中运行 `$env:PORT=5180` 后重新启动。使用本地 HTTP 服务加载 ES 模块，直接双击 HTML 可能无法运行。

## 第一次看，建议从 Transformer 开始

1. **整体架构**　选「我 爱 深度 学习」。左侧编码器读取四个词，右侧解码器每轮参考原文和已经写出的译文。点击模块可以查看它的输入、输出和计算方式。
2. **推理**　前 6 步展示编码，接下来 4 步展开第一个词的生成。观察下一轮如何把 `I` 接回输入，再预测 `love`。最后一次选出结束符，所以四个英文词需要五轮生成。
3. **训练与损失**　对照解码器输入和正确答案，观察因果掩码如何挡住未来的词。选择一个位置查看它的损失，再切换标签平滑，比较整句平均损失的变化。

播放时可用 **← / →** 单步移动、**空格** 暂停或继续、**Esc** 关闭模块说明。操作输入框或按钮时，优先使用页面上的播放控件。

> **示例数据的含义**　页面按预设步骤演示模型，部分概率和损失由浏览器根据示例数值计算。Transformer 的损失表只用五个候选词重新归一化，便于手算。图中数值不能作为真实权重的运行记录、论文测评结果或机器人控制指令。

## 模型目录

| 模型 | 可以跟着图回答的问题 |
| --- | --- |
| MLP | 四个花朵测量值怎样变成三个类别的概率？ |
| CNN | 同一个卷积核怎样在不同位置寻找笔画？ |
| RNN | 读到下一个词时，上一时刻的信息去了哪里？ |
| ResNet | 在分叉与汇合处，哪些数直接保留，哪些数经过计算？ |
| Transformer | 为什么推理逐词生成，训练却能同时预测多个位置？ |
| Native-RUA | 从视觉指点到执行子目标，中间经过了哪些步骤？ |
| π₀.₅ | 语言子任务怎样和连续动作生成衔接？ |
| GR00T N1.5 | 视觉语言模块和动作模块分别处理什么？ |
| Fast-WAM | 动作分支各层如何读取当前帧特征？ |
| Ora | 多种输入怎样进入同一条序列并生成动作码？ |
| Skydive Duo | 一边说话一边听时，不同信息流怎样交换特征？ |
| ELLSA | 同一个时间块里的声音、图像、文本和动作按什么顺序处理？ |

## 代码与验证

| 路径 | 用途 |
| --- | --- |
| [index.html](index.html) · [server.mjs](server.mjs) | 页面入口与本地开发服务器 |
| [src/app.js](src/app.js) | 页面状态、模型切换、播放和交互事件 |
| [src/models/registry.js](src/models/registry.js) | 首页分组、卡片和模型标识 |
| [src/models](src/models) | 基础架构、具身策略、多模态模型和 Transformer 的图与步骤数据 |
| [src/components](src/components) | 架构图、逐步讲解、矩阵可视化与损失计算器 |
| [src/styles/main.css](src/styles/main.css) | 样式与响应式布局 |

运行 `npm test` 执行 [渲染检查](check.mjs)。脚本在 Node.js 中模拟点击，遍历已注册模型的总览、推理和训练步骤，并检查 Transformer 的两组例句。浏览器排版、动画与论文细节仍需人工核对。

## 参与项目

欢迎在 [Issues](https://github.com/Gingkoleaves/Graphic_Translation/issues) 提出看不懂的步骤或指出图示错误。提交模型时请参考 [贡献指南](CONTRIBUTING.md)。

## 许可

本项目的代码与原创文档采用 [MIT License](LICENSE)。引用的论文、模型名称及第三方材料归各自权利人所有。
