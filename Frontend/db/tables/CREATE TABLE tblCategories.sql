
CREATE TABLE [dbo].[tblCategories](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Code] [varchar](255) NOT NULL,
	[Name] [varchar](255) NOT NULL,
	[IsProductGoods] [bit] NOT NULL,
	[IsProductService] [bit] NOT NULL,
	[Active] [bit] NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO

ALTER TABLE [dbo].[tblCategories] ADD  DEFAULT ((0)) FOR [IsProductGoods]
GO

ALTER TABLE [dbo].[tblCategories] ADD  DEFAULT ((0)) FOR [IsProductService]
GO

ALTER TABLE [dbo].[tblCategories] ADD  DEFAULT ((1)) FOR [Active]
GO