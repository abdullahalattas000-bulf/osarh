# يضبط خط النصوص العربية (cs + Arab) في سمة الملف على IBM Plex Sans Arabic
import sys, zipfile, shutil, re
src = sys.argv[1]; tmp = src + ".tmp"; F = "IBM Plex Sans Arabic"
with zipfile.ZipFile(src) as zi, zipfile.ZipFile(tmp, "w", zipfile.ZIP_DEFLATED) as zo:
    for it in zi.infolist():
        d = zi.read(it.filename)
        if it.filename.startswith("ppt/theme/theme"):
            x = d.decode("utf8")
            x = x.replace('<a:cs typeface=""/>', f'<a:cs typeface="{F}"/>')
            x = re.sub(r'<a:font script="Arab" typeface="[^"]*"/>', f'<a:font script="Arab" typeface="{F}"/>', x)
            d = x.encode("utf8")
        if it.filename == "ppt/presentation.xml":
            pass
        zo.writestr(it, d)
shutil.move(tmp, src)
print("theme fonts set")
