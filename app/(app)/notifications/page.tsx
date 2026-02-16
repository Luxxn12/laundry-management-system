"use client";

import { useEffect } from "react";
import { listNotifications, markNotificationRead } from "@/services/notifications.service";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { markRead, setNotifications } from "@/store/slices/notificationsSlice";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

export default function NotificationsPage() {
  const dispatch = useAppDispatch();
  const items = useAppSelector((state) => state.notifications.items);

  useEffect(() => {
    listNotifications().then((data) => dispatch(setNotifications(data)));
  }, [dispatch]);

  return (
    <div className="space-y-6 animate-enter">
      <div className="page-header">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 md:text-3xl">Notifications</h1>
        <p className="text-sm text-muted-foreground">Update terbaru dari sistem.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Daftar Notifikasi</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {items.map((notif) => (
            <div key={notif.id} className="flex items-start justify-between rounded-[10px] border border-white/80 bg-white/70 p-4 shadow-[0_8px_16px_rgba(15,23,42,0.05)]">
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-semibold">{notif.title}</p>
                  {!notif.read ? <Badge>New</Badge> : null}
                </div>
                <p className="text-sm text-muted-foreground">{notif.body}</p>
                <p className="text-xs text-muted-foreground">{new Date(notif.createdAt).toLocaleString("id-ID")}</p>
              </div>
              {!notif.read ? (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={async () => {
                    await markNotificationRead(notif.id);
                    dispatch(markRead(notif.id));
                    toast.success("Notifikasi dibaca");
                  }}
                >
                  Tandai Read
                </Button>
              ) : null}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
