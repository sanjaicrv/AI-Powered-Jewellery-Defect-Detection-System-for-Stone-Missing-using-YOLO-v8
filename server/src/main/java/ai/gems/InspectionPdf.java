package ai.gems;

import java.awt.Color;
import java.io.*;
import java.nio.file.Files;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.*;
import org.apache.pdfbox.pdmodel.*;
import org.apache.pdfbox.pdmodel.font.*;
import org.apache.pdfbox.pdmodel.graphics.image.PDImageXObject;

/** One renderer per report. PDF coordinates below use a top-left origin in points. */
final class InspectionPdf {
    private static final Color INK=new Color(21,35,62), MUTED=new Color(71,88,115),
        ACCENT=new Color(71,66,183), RED=new Color(184,31,58), GREEN=new Color(0,118,89),
        PALE=new Color(242,245,251), WHITE=Color.WHITE;
    private static final int PER_PAGE=10;
    private final PDFont normal=new PDType1Font(Standard14Fonts.FontName.HELVETICA);
    private final PDFont bold=new PDType1Font(Standard14Fonts.FontName.HELVETICA_BOLD);
    private final Storage storage;
    private final Inspection row;
    private final List<Detection> items;
    private final Map<Integer,List<Evidence>> evidence=new HashMap<>();
    private final Map<Integer,Optional<PDImageXObject>> images=new HashMap<>();
    private PDDocument doc;
    private PDPageContentStream pen;
    private int pages;

    InspectionPdf(Storage storage,View view){
        this.storage=storage;
        row=view.inspection();
        items=view.detections().stream().sorted(Comparator.comparingInt((Detection d)->d.frameNumber)
            .thenComparingLong(d->d.id)).toList();
        for(Evidence file:view.files()){
            if(!"REPORT".equals(file.kind))
                evidence.computeIfAbsent(file.frameNumber,k->new ArrayList<>()).add(file);
        }
    }

    private static String fmt(String format,Object... args){return String.format(Locale.ROOT,format,args);}

    private PDImageXObject frame(int number) throws IOException {
        if(images.containsKey(number))return images.get(number).orElse(null);
        var choices=new ArrayList<>(evidence.getOrDefault(number,List.of()));
        // Match the full annotated frame displayed in History, falling back to the original.
        choices.sort(Comparator.comparing(f->!"ANNOTATED".equals(f.kind)));
        for(Evidence f:choices){
            var path=storage.resolve(f.path);
            if(!Files.isRegularFile(path))continue;
            try{
                byte[] bytes=Files.readAllBytes(path);
                // The detector applies EXIF orientation. Use its aligned JPEG for tagged photos.
                if("IMAGE".equals(row.type) && !"ANNOTATED".equals(f.kind) &&
                    new String(bytes,0,Math.min(bytes.length,65536),java.nio.charset.StandardCharsets.ISO_8859_1).contains("Exif"))
                    continue;
                var image=PDImageXObject.createFromByteArray(doc,bytes,"Frame "+number);
                images.put(number,Optional.of(image));
                return image;
            }catch(IOException|IllegalArgumentException unreadable){
                // Try the paired annotation when the original is unsupported or unavailable.
            }
        }
        images.put(number,Optional.empty());
        return null;
    }

    byte[] render() throws IOException {
        try(var document=new PDDocument();var out=new ByteArrayOutputStream()){
            doc=document;
            doc.getDocumentInformation().setTitle("GemsGuard AI | Inspection "+row.id);
            Detection featured=null;
            for(var d:items.stream().sorted(Comparator.comparingDouble((Detection d)->d.score).reversed()).toList()){
                if(frame(d.frameNumber)!=null){featured=d;break;}
            }
            var details=items.size()==1 && featured!=null ? List.<Detection>of() : items;
            pages=1+(details.size()+PER_PAGE-1)/PER_PAGE;
            try(var stream=page()){
                pen=stream;
                header();
                summary(featured);
            }
            for(int start=0;start<details.size();start+=PER_PAGE){
                try(var stream=page()){
                    pen=stream;
                    header();
                    text(32,86,19,true,INK,"Detection locations");
                    text(32,104,10,false,MUTED,"Positions refer to the full frame. Pixel boxes run from the top-left corner to the bottom-right corner.");
                    for(int i=0;i<PER_PAGE && start+i<details.size();i++){
                        tile(details.get(start+i),start+i+1,32+280*(i%2),120+125*(i/2));
                    }
                }
            }
            doc.save(out);
            return out.toByteArray();
        }
    }

    private PDPageContentStream page() throws IOException {
        var p=new PDPage(org.apache.pdfbox.pdmodel.common.PDRectangle.LETTER);
        doc.addPage(p);
        return new PDPageContentStream(doc,p);
    }

    private void rect(float x,float top,float w,float h,Color color) throws IOException {
        pen.setNonStrokingColor(color);
        pen.addRect(x,792-top-h,w,h);
        pen.fill();
    }
    private void text(float x,float y,float size,boolean strong,Color color,String value)throws IOException{
        pen.setNonStrokingColor(color);
        pen.beginText();
        pen.setFont(strong?bold:normal,size);
        pen.newLineAtOffset(x,792-y);
        pen.showText(value);
        pen.endText();
    }
    private void header()throws IOException{
        rect(0,0,612,51,INK);
        text(32,32,16,true,WHITE,"GemsGuard AI");
        text(336,31,10,true,WHITE,row.type+"    /    INSPECTION #"+row.id);
        rect(32,754,548,1,PALE);
        text(32,773,9,false,MUTED,"Jewellery inspection    /    "+row.model+"    /    Inspector #"+row.inspectorId);
        text(498,773,9,true,ACCENT,fmt("Page %d of %d",doc.getNumberOfPages(),pages));
    }

    private void summary(Detection featured)throws IOException{
        boolean found=!items.isEmpty();
        String when=DateTimeFormatter.ofPattern("dd MMM uuuu, HH:mm:ss z",Locale.ENGLISH)
            .withZone(ZoneId.systemDefault()).format(row.created);
        text(32,81,10,true,MUTED,when+"     /     "+row.status+"     /     "+row.frames+" frames");
        text(32,119,26,true,found?RED:GREEN,found?"Missing stone detected":"No missing stone detected");
        text(32,143,12,true,INK,fmt("%d recorded detection%s    /    %s",items.size(),items.size()==1?"":"s",
            row.verified?"Verified by Admin":found?"Awaiting visual verification":"Analysis complete"));
        text(32,163,10,false,MUTED,fmt("Final threshold %.0f%%     /     Resolution %d px     /     Total inference %.0f ms",row.confidence*100,row.resolution,row.ms));
        if(!found){
            rect(32,192,548,95,PALE);
            text(48,222,13,true,GREEN,"No detection met the applied threshold.");
            text(48,247,11,false,INK,"This result applies to the analysed frames. It does not certify that every stone is present.");
            return;
        }
        if(featured==null){
            text(32,205,12,true,INK,"No matching photos were available for these detections.");
            text(32,228,11,false,MUTED,"See the following pages for frame numbers, confidence scores and pixel coordinates.");
            return;
        }
        var d=featured;
        var image=frame(d.frameNumber);
        text(32,195,11,true,ACCENT,"HIGHEST CONFIDENCE WITH PHOTO    /    DETECTION "+(items.indexOf(d)+1)+"    /    FRAME "+d.frameNumber);
        rect(32,207,548,297,INK);
        photo(image,d,32,207,548,297);
        rect(32,520,548,163,PALE);
        text(42,550,10,true,ACCENT,"FRAME #"+d.frameNumber);
        photo(image,d,42,559,143,108);
        text(201,547,10,true,ACCENT,"MISSING STONE LOCATION");
        text(201,573,16,true,INK,location(image,d)+" of the frame");
        text(201,596,11,false,INK,fmt("Centre %.1f%% from left, %.1f%% from top",
            50*(d.x1+d.x2)/image.getWidth(),50*(d.y1+d.y2)/image.getHeight()));
        text(201,617,11,false,INK,fmt("Confidence %.1f%%    /    Threshold %.0f%%",100*d.score,100*d.threshold));
        text(201,638,10,false,MUTED,"Pixel box "+box(d)+"    /    "+d.offsetMs+" ms");
        text(201,659,10,false,MUTED,"The red outline marks the area to inspect.");
        text(32,708,11,true,INK,"Check the marked area on the jewellery before repair.");
        if(!"IMAGE".equals(row.type))
            text(32,728,10,false,MUTED,"Movement may cause repeated detections of the same stone. The count is not a confirmed loss total.");
    }

    private String box(Detection d){return fmt("[%.0f, %.0f, %.0f, %.0f]",d.x1,d.y1,d.x2,d.y2);}
    private String location(PDImageXObject image,Detection d){
        int x=Math.clamp((int)(1.5*(d.x1+d.x2)/image.getWidth()),0,2);
        int y=Math.clamp((int)(1.5*(d.y1+d.y2)/image.getHeight()),0,2);
        return new String[]{"Upper left","Upper centre","Upper right","Middle left","Centre","Middle right",
            "Lower left","Lower centre","Lower right"}[3*y+x];
    }
    private void tile(Detection d,int number,int x,int y)throws IOException{
        var image=frame(d.frameNumber);
        rect(x,y,268,116,PALE);
        if(image!=null)photo(image,d,x+8,y+8,142,100);
        else text(x+14,y+58,10,true,MUTED,"No saved photo");
        int left=x+158;
        text(left,y+19,10,true,ACCENT,"#"+number+"   /   Frame "+d.frameNumber);
        text(left,y+39,12,true,INK,image==null?"Pixel location":location(image,d));
        text(left,y+57,9,false,INK,fmt("%.1f%% confidence",d.score*100));
        text(left,y+72,9,false,MUTED,fmt("%.0f%% threshold",d.threshold*100));
        text(left,y+87,9,false,MUTED,d.offsetMs+" ms");
        text(left,y+102,7,false,MUTED,box(d)+" px");
    }

    // Always fit the entire frame. Highlight the current detection among the model's boxes.
    private void photo(PDImageXObject image,Detection d,float x,float y,float w,float h)throws IOException{
        float iw=image.getWidth(),ih=image.getHeight();
        float scale=Math.min(w/iw,h/ih);
        float width=iw*scale,height=ih*scale;
        float left=x+(w-width)/2,top=y+(h-height)/2;
        pen.saveGraphicsState();
        pen.addRect(x,792-y-h,w,h);
        pen.clip();
        pen.drawImage(image,left,792-top-height,width,height);
        float bx=left+(float)d.x1*scale, by=792-top-(float)d.y2*scale;
        float bw=(float)(d.x2-d.x1)*scale,bh=(float)(d.y2-d.y1)*scale;
        for(var color:new Color[]{WHITE,new Color(230,24,59)}){
            pen.setStrokingColor(color);
            pen.setLineWidth((color==WHITE?3.5f:1.8f)*Math.min(1f,w/360f));
            pen.addRect(bx-1,by-1,bw+2,bh+2);
            pen.stroke();
        }
        pen.restoreGraphicsState();
    }
}
