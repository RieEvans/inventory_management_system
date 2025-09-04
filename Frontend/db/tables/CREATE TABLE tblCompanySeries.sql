CREATE TABLE [dbo].[tblCompanySeries](
	[CompanyId] [int] NOT NULL,
	[Code] [varchar](10) NOT NULL,
	[NextNumber] [int] NOT NULL,
 CONSTRAINT [PK_tblCompanySeries] PRIMARY KEY CLUSTERED 
(
	[CompanyId] ASC,
	[Code] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO

ALTER TABLE [dbo].[tblCompanySeries] ADD  CONSTRAINT [DF_tblCompanySeries_NextNumber]  DEFAULT ((1)) FOR [NextNumber]
GO

