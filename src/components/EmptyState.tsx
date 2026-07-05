import React from 'react';
import { BarChart3, LockKeyhole, Plus, Repeat2, UserPlus } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';

interface EmptyStateProps {
  onAddAccount: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ onAddAccount }) => {
  return (
    <div className="flex flex-col items-center justify-center py-14 px-4">
      <div className="w-20 h-20 rounded-2xl bg-white border border-[var(--dash-border)] flex items-center justify-center mb-6 shadow-[0_14px_30px_rgba(15,23,42,0.08)]">
        <UserPlus className="w-10 h-10 text-[var(--dash-text-muted)]" />
      </div>
      
      <h2 className="text-xl font-semibold text-[var(--dash-text-primary)] mb-2">开始使用 Codex Manager</h2>
      <p className="text-[var(--dash-text-secondary)] text-sm text-center max-w-md mb-6">
        添加您的 Codex 账号，轻松管理多个账号、一键切换、实时监控用量信息
      </p>
      
      <Button
        type="button"
        onClick={onAddAccount}
        className="h-10 rounded-full px-5"
      >
        <Plus className="h-4 w-4" />
        添加第一个账号
      </Button>
      
      {/* 功能特点 */}
      <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-4 max-w-4xl w-full">
        <Card className="text-center border-[var(--dash-border)] shadow-[0_12px_26px_rgba(15,23,42,0.06)]">
          <CardContent className="p-5">
          <div className="w-10 h-10 mx-auto mb-3 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
            <Repeat2 className="w-5 h-5" />
          </div>
          <h3 className="font-semibold text-[var(--dash-text-primary)] text-sm mb-1">一键切换</h3>
          <p className="text-xs text-[var(--dash-text-secondary)]">快速在多个账号之间切换</p>
          </CardContent>
        </Card>
        
        <Card className="text-center border-[var(--dash-border)] shadow-[0_12px_26px_rgba(15,23,42,0.06)]">
          <CardContent className="p-5">
          <div className="w-10 h-10 mx-auto mb-3 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
            <BarChart3 className="w-5 h-5" />
          </div>
          <h3 className="font-semibold text-[var(--dash-text-primary)] text-sm mb-1">用量监控</h3>
          <p className="text-xs text-[var(--dash-text-secondary)]">实时查看限额使用情况</p>
          </CardContent>
        </Card>
        
        <Card className="text-center border-[var(--dash-border)] shadow-[0_12px_26px_rgba(15,23,42,0.06)]">
          <CardContent className="p-5">
          <div className="w-10 h-10 mx-auto mb-3 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
            <LockKeyhole className="w-5 h-5" />
          </div>
          <h3 className="font-semibold text-[var(--dash-text-primary)] text-sm mb-1">安全存储</h3>
          <p className="text-xs text-[var(--dash-text-secondary)]">数据本地存储，安全私密</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default EmptyState;
