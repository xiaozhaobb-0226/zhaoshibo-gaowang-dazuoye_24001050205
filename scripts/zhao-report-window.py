# 姓名：赵士渤；学号：24001050205；时间：2026-12-16
import argparse
import ctypes
import json
from pathlib import Path
import win32con
import win32gui
import win32process
import win32ui
from PIL import Image, ImageGrab

ctypes.windll.user32.SetProcessDPIAware()

zhao_parser = argparse.ArgumentParser()
zhao_parser.add_argument('--pid', type=int)
zhao_parser.add_argument('--title')
zhao_parser.add_argument('--output')
zhao_args = zhao_parser.parse_args()
zhao_windows = []
def zhao_visit(zhao_handle, zhao_extra):
    zhao_title = win32gui.GetWindowText(zhao_handle)
    zhao_pid = win32process.GetWindowThreadProcessId(zhao_handle)[1]
    if win32gui.IsWindowVisible(zhao_handle) and zhao_title and (not zhao_args.pid or zhao_args.pid == zhao_pid) and (not zhao_args.title or zhao_args.title in zhao_title):
        zhao_windows.append({'zhaoHandle': zhao_handle, 'zhaoPid': zhao_pid, 'zhaoTitle': zhao_title})
win32gui.EnumWindows(zhao_visit, None)
print(json.dumps(zhao_windows, ensure_ascii=False))
if zhao_args.output:
    if len(zhao_windows) != 1:
        raise RuntimeError('Select exactly one owned report window')
    zhao_handle = zhao_windows[0]['zhaoHandle']
    win32gui.ShowWindow(zhao_handle, win32con.SW_RESTORE)
    win32gui.SetWindowPos(zhao_handle, win32con.HWND_TOP, 20, 20, 1400, 960, win32con.SWP_SHOWWINDOW)
    try:
        win32gui.SetForegroundWindow(zhao_handle)
    except Exception:
        pass
    import time
    time.sleep(1)
    zhao_rect = win32gui.GetWindowRect(zhao_handle)
    zhao_width, zhao_height = zhao_rect[2] - zhao_rect[0], zhao_rect[3] - zhao_rect[1]
    zhao_dc = win32gui.GetWindowDC(zhao_handle)
    zhao_source = win32ui.CreateDCFromHandle(zhao_dc)
    zhao_target = zhao_source.CreateCompatibleDC()
    zhao_bitmap = win32ui.CreateBitmap()
    zhao_bitmap.CreateCompatibleBitmap(zhao_source, zhao_width, zhao_height)
    zhao_target.SelectObject(zhao_bitmap)
    zhao_success = ctypes.windll.user32.PrintWindow(zhao_handle, zhao_target.GetSafeHdc(), 2)
    if not zhao_success:
        raise RuntimeError('Native window capture failed')
    zhao_image = Image.frombuffer('RGB', (zhao_width, zhao_height), zhao_bitmap.GetBitmapBits(True), 'raw', 'BGRX', 0, 1)
    zhao_image.save(Path(zhao_args.output))
    win32gui.DeleteObject(zhao_bitmap.GetHandle())
    zhao_target.DeleteDC()
    zhao_source.DeleteDC()
    win32gui.ReleaseDC(zhao_handle, zhao_dc)
