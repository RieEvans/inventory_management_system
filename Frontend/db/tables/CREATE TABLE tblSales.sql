CREATE TABLE [dbo].[tblSales](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[CustomerId] [int] NOT NULL,
	[ProductId] [int] NOT NULL,
	[Type] [varchar](10) NOT NULL,
	[Quantity] [int] NOT NULL,
	[UnitPrice] [decimal](18, 2) NOT NULL,
	[TotalAmount]  AS ([Quantity]*[UnitPrice]) PERSISTED,
	[CreationDate] [datetime] NOT NULL,
	[Status] [varchar](50) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO

ALTER TABLE [dbo].[tblSales] ADD  DEFAULT ((1)) FOR [Quantity]
GO

ALTER TABLE [dbo].[tblSales] ADD  DEFAULT (getdate()) FOR [CreationDate]
GO

ALTER TABLE [dbo].[tblSales] ADD  DEFAULT ('Pending') FOR [Status]
GO

ALTER TABLE [dbo].[tblSales]  WITH CHECK ADD FOREIGN KEY([CustomerId])
REFERENCES [dbo].[tblCustomers] ([Id])
GO

ALTER TABLE [dbo].[tblSales]  WITH CHECK ADD FOREIGN KEY([ProductId])
REFERENCES [dbo].[tblProducts] ([Id])
GO

ALTER TABLE [dbo].[tblSales]  WITH CHECK ADD CHECK  (([Type]='Service' OR [Type]='Goods'))
GO