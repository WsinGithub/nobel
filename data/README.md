# data

这里保存通过 JSON Schema 校验的规范化实体，采用一实体一文件：

```text
data/
├── prizes/
├── laureates/
├── contributions/
├── events/
├── works/
├── institutions/
├── places/
├── sources/
└── claims/
```

这些子目录将在第一次写入相应实体时创建。不要把 Web 展示坐标、颜色或图表分组等界面状态写入规范数据。
