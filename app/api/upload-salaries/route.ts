import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const rows = await request.json()

    if (!Array.isArray(rows) || rows.length === 0) {
      return NextResponse.json({ error: '数据为空或格式不正确' }, { status: 400 })
    }

    // 清空旧数据
    const { error: deleteError } = await supabase
      .from('salaries')
      .delete()
      .neq('id', 0)

    if (deleteError) {
      return NextResponse.json({ error: `清空数据失败: ${deleteError.message}` }, { status: 500 })
    }

    // 批量插入新数据（去除 id 字段，由数据库自增生成）
    const rowsWithoutId = rows.map(({ id: _id, ...rest }: Record<string, unknown>) => rest)
    const { error: insertError } = await supabase
      .from('salaries')
      .insert(rowsWithoutId)

    if (insertError) {
      return NextResponse.json({ error: `插入数据失败: ${insertError.message}` }, { status: 500 })
    }

    return NextResponse.json({ success: true, count: rows.length })
  } catch (e) {
    return NextResponse.json({ error: `请求处理失败: ${e}` }, { status: 500 })
  }
}
