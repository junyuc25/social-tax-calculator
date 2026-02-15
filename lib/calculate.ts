import { supabase } from '@/lib/supabase'

interface SalaryRow {
  employee_id: string
  employee_name: string
  month: string
  salary_amount: number
}

interface CityRow {
  city_name: string
  year: string
  base_min: number
  base_max: number
  rate: number
}

interface ResultRow {
  employee_name: string
  avg_salary: number
  contribution_base: number
  company_contribution: number
}

export async function runCalculation(): Promise<{ success: boolean; count?: number; error?: string }> {
  // 1. 从 salaries 表读取所有数据
  const { data: salaries, error: salariesError } = await supabase
    .from('salaries')
    .select('*')

  if (salariesError) {
    return { success: false, error: `读取工资数据失败: ${salariesError.message}` }
  }

  if (!salaries || salaries.length === 0) {
    return { success: false, error: 'salaries 表中没有数据' }
  }

  // 2. 从月份字段提取年份（取 YYYYMM 的前4位）
  const year = (salaries as SalaryRow[])[0].month.substring(0, 4)

  // 3. 从 cities 表查询匹配年份的记录
  const { data: cities, error: citiesError } = await supabase
    .from('cities')
    .select('*')
    .eq('year', year)

  if (citiesError) {
    return { success: false, error: `读取城市标准失败: ${citiesError.message}` }
  }

  if (!cities || cities.length === 0) {
    return { success: false, error: `未找到 year=${year} 的城市社保标准` }
  }

  const city = cities[0] as CityRow
  const { base_min, base_max, rate } = city

  // 4. 按 employee_name 分组，计算年度月平均工资
  const employeeMap = new Map<string, number[]>()

  for (const row of salaries as SalaryRow[]) {
    // 只取匹配年份的月份记录
    if (row.month.substring(0, 4) !== year) continue

    if (!employeeMap.has(row.employee_name)) {
      employeeMap.set(row.employee_name, [])
    }
    employeeMap.get(row.employee_name)!.push(row.salary_amount)
  }

  const results: ResultRow[] = []

  for (const [employee_name, amounts] of employeeMap.entries()) {
    // 年度月平均工资
    const avg_salary = amounts.reduce((sum, v) => sum + v, 0) / amounts.length

    // 5. 确定最终缴费基数
    let contribution_base: number
    if (avg_salary < base_min) {
      contribution_base = base_min
    } else if (avg_salary > base_max) {
      contribution_base = base_max
    } else {
      contribution_base = avg_salary
    }

    // 6. 计算公司应缴纳金额
    const company_contribution = contribution_base * rate

    results.push({
      employee_name,
      avg_salary: Math.round(avg_salary * 100) / 100,
      contribution_base: Math.round(contribution_base * 100) / 100,
      company_contribution: Math.round(company_contribution * 100) / 100,
    })
  }

  // 7. 清空 results 表后批量插入
  const { error: deleteError } = await supabase
    .from('results')
    .delete()
    .neq('id', 0)

  if (deleteError) {
    return { success: false, error: `清空结果表失败: ${deleteError.message}` }
  }

  const { error: insertError } = await supabase
    .from('results')
    .insert(results)

  if (insertError) {
    return { success: false, error: `写入结果失败: ${insertError.message}` }
  }

  return { success: true, count: results.length }
}
