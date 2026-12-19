# Overskyrc · RC Aircraft Parts Advisor

[![中文](docs/zh.svg)](README.zh-CN.md)

Overskyrc helps you choose parts for an RC aircraft. Describe what you’re building, which parts you already have and what you need to connect. The assistant can compare plugs, check a receiver protocol, show a labeled product photo and link to the matching store option.

**[Download Overskyrc v1.5.0](https://github.com/ZAKIZJ/Overskyrc/releases/download/v1.5.0/Overskyrc-1.5.0.zip)** · [AliExpress catalog](references/ofly.md) · [Independent stores](references/international.md) · [Skill instructions](SKILL.md)

## Try it

1. Extract the ZIP and keep the entire `overskyrc` folder together. In an agent that supports local skills, add that folder to its skills directory. Check that `overskyrc/SKILL.md` is directly inside it. Agents with project support can also open the extracted folder as a project.
2. Start a new chat. Try “I need a 1.7 gram micro servo with a Futaba plug. Where can I buy it?” or “Can I get a 1 mm three-pin extension cable for my receiver?”
3. Check the highlighted option, plug and protocol on the store page. If the selection is missing, refresh once. If it is still missing or different, confirm the option with the seller before ordering.

The agent must have access to the skill. Downloading the repository alone does not enable it in a public chatbot. Image and link support varies by client. Qwen Brand Space requires its own import format.

## Which store will I see?

The language buttons change this guide. Your **question language** determines the shopping links, regardless of your delivery address.

| Question language | Shopping links |
| --- | --- |
| English, Japanese or any language other than Chinese | [Overskyrc](https://www.overskyrc.com/) or [Dronetrex](https://www.dronetrex.com/), plus [Ofly RC Store on AliExpress](https://www.aliexpress.com/store/1101528380) |
| Simplified or traditional Chinese, including questions with English model names | [Wuhan Feiyitian Model on Taobao](https://shop64030183.taobao.com/) |

If you send just a model number, the agent uses the previous question’s language. Without context it uses international links. Taobao may ask you to sign in before showing an item. Use the official site or app, then check the selected option again.

For Ofly on AliExpress, ordinary items usually ship via **AliExpress Standard Shipping** and batteries via **Seller’s Shipping**. Both estimates are 13–19 days. Check the route, price and delivery estimate for your destination at checkout.

## What we checked

- **AliExpress** covers 183 products and 888 variants. The intended option was selected for 845 links, including one that needed a refresh. We disabled 21 sold-out links that switched to another option. A further 22 could not be confirmed for the test destination. The seven existing independent product pages are unchanged.
- **Taobao** covers 407 searchable products and two delisting notices. The desktop check confirmed 1,503 variant links. Another 44 unavailable options lead only to the product page. Seven single-option items have no variant ID. The catalog snapshot is from December 13, 2026, with desktop checks through December 19, 2026.
- **Product evidence** includes seller descriptions, annotated images and selected buyer feedback. A scale photo shows one sample. AI summaries help locate information and flag conflicts. A selected link does not verify physical compatibility, stock or current pricing.

## Optional local lookup and MCP

With Node.js 18 or later, run these commands from the extracted folder. No additional packages are required.

```sh
node scripts/advisor.cjs "I need a 1.7g low voltage digital servo with a 1.25 mm plug."
node --test tests/routing.test.cjs tests/ofly.test.cjs tests/buyer.test.cjs
```

For MCP over stdio, set the command to `node` and pass the absolute path to `scripts/server.cjs`. The read-only tool `feiyitian_query` takes a `question` string. For mixed-language text, pass the original `language` tag, such as `zh-Hant`, `ja` or `es`. The offline script returns international guidance in English and structured links. The agent can respond in the buyer’s language. The tool reads bundled data and cannot sign in to stores or place orders.

## License

Code and skill rules use the [MIT license](LICENSE). Product materials and images remain with their respective rights holders and are licensed only for use with this assistant. See the [content terms](CONTENT-LICENSE.md).
