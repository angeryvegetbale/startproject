"use client";

import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { User, Mail, Shield, Calendar, LogOut, Globe, Check } from "lucide-react";
import { format } from "date-fns";
import { zhCN, enUS } from "date-fns/locale";

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const { t, language, setLanguage } = useLanguage();

  if (!user) return null;

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex items-center gap-6">
        <Avatar className="h-24 w-24 border-4 border-white shadow-xl">
          <AvatarImage src={`https://api.dicebear.com/7.x/notionists/svg?seed=${user.username}`} />
          <AvatarFallback className="text-2xl bg-slate-200">{user.username[0].toUpperCase()}</AvatarFallback>
        </Avatar>
        <div>
          <h1 className="text-3xl font-bold text-slate-900">{user.username}</h1>
          <p className="text-slate-500">{user.email}</p>
        </div>
      </div>

      <div className="grid gap-6">
        <Card className="rounded-2xl border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-white">
          <CardHeader>
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <User className="h-5 w-5 text-blue-500" />
              {t('profile.personalInfo')}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center py-2 border-b border-slate-50">
              <div className="flex items-center gap-3 text-slate-500">
                <Mail className="h-4 w-4" />
                <span>{t('profile.email')}</span>
              </div>
              <span className="font-medium text-slate-900">{user.email}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-slate-50">
              <div className="flex items-center gap-3 text-slate-500">
                <Shield className="h-4 w-4" />
                <span>{t('profile.role')}</span>
              </div>
              <span className="font-medium text-slate-900">{t('profile.premiumUser')}</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <div className="flex items-center gap-3 text-slate-500">
                <Calendar className="h-4 w-4" />
                <span>{t('profile.memberSince')}</span>
              </div>
              <span className="font-medium text-slate-900">
                {user.createdAt 
                  ? format(new Date(user.createdAt), language === 'zh' ? "yyyy年MM月" : "MMMM yyyy", { locale: language === 'zh' ? zhCN : enUS }) 
                  : 'February 2026'}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Language Switcher */}
        <Card className="rounded-2xl border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-white">
          <CardHeader>
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <Globe className="h-5 w-5 text-green-500" />
              {t('profile.language')}
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <Button
              variant={language === 'zh' ? 'default' : 'outline'}
              className={language === 'zh' ? 'bg-slate-900 text-white rounded-xl' : 'rounded-xl'}
              onClick={() => setLanguage('zh')}
            >
              中文 (简体)
              {language === 'zh' && <Check className="ml-2 h-4 w-4" />}
            </Button>
            <Button
              variant={language === 'en' ? 'default' : 'outline'}
              className={language === 'en' ? 'bg-slate-900 text-white rounded-xl' : 'rounded-xl'}
              onClick={() => setLanguage('en')}
            >
              English
              {language === 'en' && <Check className="ml-2 h-4 w-4" />}
            </Button>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-white overflow-hidden">
          <Button 
            variant="ghost" 
            className="w-full h-14 justify-start text-red-500 hover:bg-red-50 hover:text-red-600 rounded-none px-6"
            onClick={logout}
          >
            <LogOut className="mr-3 h-5 w-5" />
            {t('profile.signOut')}
          </Button>
        </Card>
      </div>
    </div>
  );
}
