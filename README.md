# Shadowing Web Builder · 英语影子跟读

用一段 YouTube 视频和带时间戳的字幕，生成 Shadowing Lab 风格的逐句跟读网页。适合英语老师备课、直播演示和个人口语练习。

## 安装

下载并解压仓库，把含有 `SKILL.md` 的目录命名为 `shadowing-web-builder`，放到 Codex 的个人技能目录中。保留 `agents`、`assets`、`references` 和 `scripts` 四个子目录。

## 使用示例

在 Codex 中发送这段请求，按需替换视频链接和起止时间。

> 用 $shadowing-web-builder 把 https://www.youtube.com/watch?v=Qr7la25a82E 的 03:13–05:34 做成英语影子跟读网页。保留原版布局，加入中文翻译、点词释义和回忆提示。请获取真实字幕，并给我一个本地预览。

网页支持逐句播放、循环、变速、双语字幕、录音回听和学习进度。首次录音需允许麦克风访问，录音只保留在当前浏览器会话中。

## 素材与模板

当前模板通过 YouTube 嵌入播放器播放原视频。自动获取字幕失败时，可按[字幕规范](references/transcript-schema.md)提供带时间戳的字幕。仓库不含课堂视频，也未集成本地 MP4 播放器。

在仓库根目录运行 `python3 scripts/validate_resources.py` 可检查配套资源是否完整。详细流程见 [SKILL.md](SKILL.md)。
