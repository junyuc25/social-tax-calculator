import Link from 'next/link'
import { supabase } from '@/lib/supabase'

interface ResultRow {
  id: number
  employee_name: string
  avg_salary: number
  contribution_base: number
  company_contribution: number
}

export default async function ResultsPage() {
  const { data, error } = await supabase
    .from('results')
    .select('*')
    .order('employee_name', { ascending: true })

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <Link href="/" className="text-sm text-gray-500 hover:text-gray-700">← 返回主页</Link>
        </div>
        <h1 className="text-2xl font-bold text-gray-800 mb-8">计算结果查询</h1>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-600 text-sm">
            数据加载失败：{error.message}
          </div>
        )}

        {!error && (!data || data.length === 0) && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center text-gray-400">
            <p className="text-lg mb-2">暂无计算结果</p>
            <p className="text-sm">
              请先前往{' '}
              <Link href="/upload" className="text-blue-500 hover:underline">数据上传</Link>
              {' '}页面上传数据并执行计算。
            </p>
          </div>
        )}

        {!error && data && data.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="text-left px-6 py-4 font-semibold text-gray-600">员工姓名</th>
                  <th className="text-right px-6 py-4 font-semibold text-gray-600">年度月均工资（元）</th>
                  <th className="text-right px-6 py-4 font-semibold text-gray-600">缴费基数（元）</th>
                  <th className="text-right px-6 py-4 font-semibold text-gray-600">公司缴纳金额（元）</th>
                </tr>
              </thead>
              <tbody>
                {(data as ResultRow[]).map((row, index) => (
                  <tr
                    key={row.id}
                    className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}
                  >
                    <td className="px-6 py-4 font-medium text-gray-800">{row.employee_name}</td>
                    <td className="px-6 py-4 text-right text-gray-600">{row.avg_salary.toFixed(2)}</td>
                    <td className="px-6 py-4 text-right text-gray-600">{row.contribution_base.toFixed(2)}</td>
                    <td className="px-6 py-4 text-right font-semibold text-green-700">{row.company_contribution.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="px-6 py-3 border-t border-gray-100 text-xs text-gray-400">
              共 {data.length} 位员工
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
