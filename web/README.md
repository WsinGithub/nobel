# Nobel Research Atlas

`web/` 是 `nobel` 资料库的可视化 Wiki。canonical data 仍位于
`../prizes/**/prize.json`；网站使用可重复生成的 `app/data/catalog.json`，
而不是成为第二份事实来源。

## 更新数据

在仓库根目录运行：

```powershell
python scripts/build_web_data.py
python scripts/validate.py
```

## 本地开发

```powershell
cd web
npm install
npm run dev
```

## 当前视图

- 奖项浏览、搜索、筛选和排序
- 同屏比较最多四个奖项
- 获奖时机构、国家和近似获奖年龄排行
- 基于受控词表的主题与方法聚类，包括 STM、TEM、SEM

排行榜和聚类均为派生视图。机构按 laureate–award affiliation 计数；国家取
获奖时机构所在国；年龄暂按 `获奖年份 - 出生年份` 近似计算。
