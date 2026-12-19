# CGAX-Pages

由 `uxudjs/CfGfwAX` 使用的自托管管理前端。

GitHub Pages：<https://uxudjs.github.io/CGAX-Pages/>

## 发布检查

使用 Node.js 24，在仓库根目录执行以下命令。输出目录须尚不存在。

```sh
node --test
node scripts/stage-pages.mjs ../CGAX-preview
```

`main` 更新后先运行测试，再将 `scripts/stage-pages.mjs` 中列出的文件按原路径打包。加入公开资源时一并更新清单与回归测试。部署由 `github-pages` 环境控制。若测试已通过但部署长时间等待，先检查环境审批与允许发布的分支，保留既有保护规则。

发布后核对 [Actions](https://github.com/uxudjs/CGAX-Pages/actions/workflows/static.yml) 的提交版本及 [登录页面](https://uxudjs.github.io/CGAX-Pages/login/)。线上功能还取决于 Worker 和绑定配置。
