# Laofan Notes List

在 Obsidian 侧栏浏览笔记卡片，按修改时间找最近的内容，或用「今日已看」回到今天读过的笔记。

Browse note cards in the Obsidian sidebar. Use 今日已看 (Viewed today) to revisit notes in the order you opened them. The file explorer can also include HTML files in search results.

## 安装与升级 · Installation

1. [下载最新版本 / Download the latest release](https://github.com/laofan95/Obsidian-Laofan-Notes-List/releases/latest)。解压后把 laofan 文件夹放进笔记库的 .obsidian/plugins/ 下。
2. 确认文件位置为 .obsidian/plugins/laofan/main.js，同级还有 manifest.json 和 styles.css。重启 Obsidian，在第三方插件中启用 Laofan Notes List，点击侧栏列表图标。
3. 第一次使用可先在测试库打开两篇笔记，切换到「今日已看」查看结果。文件树搜索默认不含 HTML，可手动开启并记住选择。

Extract the laofan folder into your vault’s .obsidian/plugins/ directory. Restart Obsidian, enable Laofan Notes List under Community plugins and click the list icon. To upgrade, back up your vault, disable the plugin and replace only main.js, manifest.json and styles.css. Keep your local data.json.

升级前请备份笔记库，停用插件后仅替换上述三个文件，保留本地设置。附件清理前请核实其他笔记是否也引用了该附件。

## 数据与可选服务 · Privacy

基础列表无需 API 密钥。使用 DeepSeek 功能时，请求可能包含笔记内容。网页导入会访问目标网站。抖音功能需要另行运行服务，默认地址为 127.0.0.1:5050，安装包不含服务端。

AI requests can send note content to DeepSeek. Web imports contact the source website. The optional Douyin integration needs a separate service. Keep settings, keys and reading history private. Never attach data.json or cache files to an issue.

## 维护 · Maintenance

[更新记录 / Changelog](CHANGELOG.md) · [反馈问题 / Report an issue](https://github.com/laofan95/Obsidian-Laofan-Notes-List/issues) · [MIT](LICENSE)

反馈时请附 Obsidian 版本、插件版本、系统、复现步骤和预期结果。请使用虚构笔记复现。

## 早期版本截图 · Original v1 interface

<img width="1887" height="1489" alt="image" src="https://github.com/user-attachments/assets/6dc02d57-ff25-4b96-b3dd-33d087348600" />
<img width="1453" height="1393" alt="image" src="https://github.com/user-attachments/assets/c23b7170-3bbb-400a-aa7d-b047fdbd01a5" />
