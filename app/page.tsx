import Link from 'next/link'

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-8">
      <div className="mb-10 text-center">
        <h1 className="text-3xl font-bold text-gray-800">五险一金计算器</h1>
        <p className="mt-2 text-gray-500">根据员工工资数据和城市社保标准，计算公司缴纳金额</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-6 w-full max-w-2xl">
        <Link
          href="/upload"
          className="flex-1 bg-white rounded-2xl shadow-md p-8 hover:shadow-lg hover:-translate-y-1 transition-all duration-200 cursor-pointer border border-gray-100"
        >
          <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-xl mb-4">
            <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-gray-800 mb-2">数据上传</h2>
          <p className="text-gray-500 text-sm leading-relaxed">
            上传城市社保标准和员工工资 Excel 文件，并触发社保缴费计算。
          </p>
        </Link>

        <Link
          href="/results"
          className="flex-1 bg-white rounded-2xl shadow-md p-8 hover:shadow-lg hover:-translate-y-1 transition-all duration-200 cursor-pointer border border-gray-100"
        >
          <div className="flex items-center justify-center w-12 h-12 bg-green-100 rounded-xl mb-4">
            <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-gray-800 mb-2">结果查询</h2>
          <p className="text-gray-500 text-sm leading-relaxed">
            查看所有员工的年度月均工资、缴费基数及公司应缴纳金额。
          </p>
        </Link>
      </div>
    </main>
  )
}
