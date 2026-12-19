# Overskyrc 航模选型助手

武汉飞翼天模型的多语言航模选型助手。买家使用同一个 Skill，按当前提问语言获取购买链接。

| 提问 | 购买渠道 |
|---|---|
| 中文，包括简繁体和夹有英文型号的中文 | [武汉飞翼天模型淘宝店](https://shop64030183.taobao.com/)及对应规格 |
| 英文、日文及其他所有语言 | [Overskyrc](https://www.overskyrc.com/) 或 [Dronetrex](https://www.dronetrex.com/) ＋ 速卖通 [Ofly RC Store](https://www.aliexpress.com/store/1101528380) |

**RC Aircraft Parts Advisor** · Ask in your language. Download the ZIP below, unzip it and open the `overskyrc` folder in a compatible agent. Try “Which plug should I choose for a 1.7g micro servo?” See the [international product directory](references/international.md). Confirm the exact variant and shipping with the store.

**[下载 v1.5.0 安装包](https://github.com/ZAKIZJ/Overskyrc/releases/download/v1.5.0/Overskyrc-1.5.0.zip)** · [技能规则](SKILL.md) · [商品图册](references/photos.md) · [技术手册卡](references/manuals.md)

## 使用

1. 下载并解压，保留 `overskyrc/` 目录及全部子目录。支持本地 Skill 的客户端可将此目录放入技能目录，确认下一层直接是 `SKILL.md`。支持项目文件的客户端可将该目录作为独立项目打开。
2. 在新会话中输入「我想给轻型固定翼配个1.7克微型舵机，插头怎么选？」。也可以问「想买1.7克超微型低压数码舵机，带1毫米插头的」。
3. 点击链接后，淘宝有时会要求先登录才能查看商品详情。请在淘宝官方页面或 App 内登录，返回后核对商品和已选规格。登录或跳转后若未保留选择，请按助手列出的选项手选。置灰或资料有冲突时先咨询客服。

仅下载仓库不会让公共 AI 应用自动启用技能。不同客户端的本地文件、图片和外链支持可能不同。请勿把此包当作千问品牌空间的专用导入包。

## 本地查询与 MCP

可选用 Node.js 18 或以上版本，在本目录运行，无需安装第三方依赖。

```sh
node scripts/advisor.cjs "想买1.7克超微型低压数码舵机，带1毫米插头的"
```

支持 MCP stdio 的客户端可用 `node` 启动 `scripts/server.cjs`，参数填写脚本的绝对路径。只读工具 `feiyitian_query` 接收字符串字段 `question`。本地脚本只查询随包数据，不登录店铺、不操作交易。

## 多语言选型

Agent 根据每轮原问题的语言选择渠道，不按收货地址分流。只给型号时沿用上文的提问语言，缺少上下文时默认走国际入口。非中文问题由 Agent 用买家语言回答。

命令行示例 `node scripts/advisor.cjs "I need a 1.7g low voltage digital servo with a 1.25 mm plug."`。本地脚本离线判断常见文字和型号，国际结果提供英文说明及结构化链接。混合语句和仅含汉字的日文可能有歧义，MCP 客户端可传入原提问语言 `language`，如 `zh-Hant`、`ja` 或 `es`。运行 `node --test tests/routing.test.cjs tests/ofly.test.cjs tests/buyer.test.cjs` 可复测两种渠道。

## 数据范围

[Ofly RC Store 规格目录](references/ofly.md) 收录 183 件商品、888 个规格编号。可以直接说商品名称、用途和要选的规格，不需要查编号。遇到同名选项先核对商品图，缺货规格不提供购买直链。海外商品和淘宝 SKU 不自动互换。原有 7 个独立站商品页保持不变。

本次在速卖通买家页面逐条检查，845 条选中目标规格，其中 1 条刷新后才显示选中。21 条售罄后跳转到其他选项，已停用其购买直链。22 条受测试收货地区限制，保留待核对提示。购买前请核对页面高亮选项和目的地。图片称重只代表图中样品，平台 AI 摘要只用于检索和提示冲突。

试问 `Can I get a 1 mm 3-pin male-to-female extension cable for my receiver?` 或 `I need a 1.25 mm Y cable for my micro receiver.`。跳转后请核对高亮选项、协议和插头。目的地、库存或客户端可能影响自动选择。

商品快照日期为 2026-12-13，淘宝桌面端核查截至 2026-12-19。407 件商品可查询，另保留 2 件下架提示。1,503 条规格链接核查时能直接选中，44 条置灰仅保留商品页，7 件单规格商品没有 SKU 编号。实际价格、库存及在售状态以淘宝为准。页面选中不代表实体适配已测试。

## 授权

代码与技能规则采用 [MIT](LICENSE)。商品资料和图片保留原权利，仅供随本助手使用，详见[商品内容使用说明](CONTENT-LICENSE.md)。
