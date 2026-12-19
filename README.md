# Overskyrc · RC Aircraft Parts Advisor

[![中文](docs/zh.svg)](README.zh-CN.md)

Overskyrc helps you choose parts for your RC plane or car. Tell the assistant what you’re building and which parts you already have. It can compare options, show a labeled product photo and help you find the right listing.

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
| Simplified or traditional Chinese, including questions with English model names | [Wuhan Feiyitian Model on Taobao](https://shop64030183.taobao.com/) |
| English, Japanese or any language | [Overskyrc](https://www.overskyrc.com/) or [Dronetrex](https://www.dronetrex.com/), plus [Ofly RC Store on AliExpress](https://www.aliexpress.com/store/1101528380) |

## Not sure which part fits?

Start with what you’re building. If you don’t know the part number, describe the part you want to replace. In a chat that supports images, a close-up of the plug next to the socket can help narrow down the options.

- **RC plane** — “I’m building a small indoor plane. Which lightweight servo will fit this receiver?”
- **RC car** — “My tiny RC car has a five-wire steering servo. What should I check before buying a replacement?”

## RC aircraft and car parts

We specialize in small RC aircraft and also carry selected parts for RC cars. The range varies by store.

| What you’re working on | Parts you can ask about |
| --- | --- |
| Controlling and stabilizing a plane | Micro digital servos, linear servos, receivers with built-in stabilization and transmitter modules |
| Powering a plane | Brushed and brushless motors, speed controllers (ESCs), gearboxes, propellers and electric ducted fans |
| Steering a car | Micro steering servos, metal-gear servos and low-profile servos for tight spaces |
| Driving a small RC car | Miniature receivers, receivers with built-in speed controllers and reversible controllers for brushed or brushless motors |
| Connecting and powering components | Plugs, adapters, servo extensions, Y cables, LiPo batteries and chargers |

## How can Overskyrc help?

- **Choose a replacement.** Compare the old servo’s dimensions, mounting holes, plug and wire count with the available options. A photo of the label can help identify the version.
- **Match parts you already own.** Check whether your radio and receiver use the same protocol, or which propeller bore fits your motor shaft.
- **Compare packages.** Find out whether a motor comes with a controller, propeller or mount, and which parts you would need to buy separately.
- **Pick the right store option.** When there’s a clear match, the assistant gives you the option name and a purchase link. If two options look alike, it points out what to check before ordering.

## Optional local lookup and MCP

With Node.js 18 or later, run these commands from the extracted folder. No additional packages are required.

```sh
node scripts/advisor.cjs "I need a 1.7g low voltage digital servo with a 1.25 mm plug."
node --test tests/routing.test.cjs tests/ofly.test.cjs tests/buyer.test.cjs
```

For MCP over stdio, set the command to `node` and pass the absolute path to `scripts/server.cjs`. The read-only tool `feiyitian_query` takes a `question` string. For mixed-language text, pass the original `language` tag, such as `zh-Hant`, `ja` or `es`. The offline script returns international guidance in English and structured links. The agent can respond in the buyer’s language. The tool reads bundled data and cannot sign in to stores or place orders.

## License

Code and skill rules use the [MIT license](LICENSE). Product materials and images remain with their respective rights holders and are licensed only for use with this assistant. See the [content terms](CONTENT-LICENSE.md).
