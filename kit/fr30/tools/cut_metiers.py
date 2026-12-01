from PIL import Image, ImageDraw
import json,io,base64,sys
B="/mnt/user-data/uploads/Game Assets/moderninteriors-win/1_Interiors/16x16/Theme_Sorter/"
S={'h':'19_Hospital_16x16.png','c':'5_Classroom_and_library_16x16.png','g':'8_Gym_16x16.png','i':'24_Ice_Cream_Shop.png'}
# name:(sheet,x0,y0,x1,y1)  -- each crop is trimmed to its alpha box
C={
 'i_freezer_a':('i',160,86,240,111),'i_freezer_b':('i',160,112,240,130),'i_freezer_c':('i',160,131,240,144),
 'i_case_1':('i',161,151,177,173),'i_case_2':('i',177,151,193,173),'i_case_3':('i',194,151,209,173),
 'i_mach_a':('i',51,128,75,160),'i_mach_b':('i',82,135,107,160),'i_counter':('i',114,140,141,160),
 'i_cone_red':('i',50,55,66,80),'i_cone_van':('i',66,56,80,80),'i_cone_van2':('i',80,56,94,80),'i_cone_red2':('i',94,55,111,80),
 'i_menu_pink':('i',130,10,158,37),'i_menu_gold':('i',162,10,190,37),'i_fridge_top':('i',192,7,240,31),'i_sign':('i',241,2,255,24),
 'i_table':('i',1,81,14,111),'i_chair_a':('i',19,88,32,108),'i_chair_b':('i',34,88,47,108),'i_stool':('i',50,100,75,128),
 'h_desk':('h',64,148,153,188),'h_bed':('h',86,386,108,429),'h_skel':('h',2,555,17,587),'h_plant_big':('h',53,185,76,216),
 'h_chair_y':('h',83,200,96,223),'h_medshelf':('h',82,99,113,134),'h_cabinet':('h',35,440,62,480),'h_monitor':('h',182,248,204,264),
 'h_plant_s':('h',16,185,32,216),'h_flower':('h',2,304,16,326),'h_chair_b':('h',83,296,96,319),
 'g_ball_blue':('g',118,3,138,23),'g_ball_red':('g',118,36,138,56),'g_barbell':('g',144,5,177,16),'g_bench':('g',176,24,206,56),
 'g_treadmill':('g',189,140,211,176),'g_mat_red':('g',2,66,46,106),'g_mat_blue':('g',2,116,46,153),'g_rack_db':('g',4,226,46,250),
 'g_cycle':('g',232,138,251,176),'g_mirror':('g',64,168,96,190),'g_kettle':('g',244,10,256,24),'g_radio':('g',208,98,224,116),
 'g_plates':('g',130,368,160,398),'g_bench2':('g',208,24,244,56),'g_multi':('g',148,200,174,250),
 'c_sdesk_a':('c',35,49,58,71),'c_sdesk_b':('c',66,49,86,71),'c_teacher_desk':('c',80,28,112,48),'c_board_green':('c',127,10,150,46),
 'c_board_easel':('c',160,78,190,100),'c_blackboard':('c',208,80,242,106),'c_globe':('c',208,10,226,36),'c_globe2':('c',224,10,242,36),
 'c_shelf':('c',64,116,96,152),'c_cubby':('c',192,80,208,106),'c_corkboard':('c',3,92,29,112),'c_book_stack':('c',192,248,214,276),
 'c_computer':('c',0,160,20,194),
}
if __name__=='__main__':
    ims={k:Image.open(B+v).convert('RGBA') for k,v in S.items()}
    out={};tiles=[]
    for n,(s,x0,y0,x1,y1) in C.items():
        c=ims[s].crop((x0,y0,x1,y1));bb=c.getbbox()
        if not bb: print('EMPTY',n);continue
        c=c.crop(bb);out[n]=c;tiles.append((n,c))
    k=3;W=1500;x=y=0;rowh=0;cv=Image.new('RGBA',(W,1500),(120,150,170,255));d=ImageDraw.Draw(cv)
    for n,c in tiles:
        w,h=c.width*k,c.height*k
        if x+max(w,70)>W:x=0;y+=rowh+14;rowh=0
        cv.alpha_composite(c.resize((w,h),Image.NEAREST),(x,y+12));d.text((x,y),n,fill=(255,255,0,255))
        x+=max(w,70)+6;rowh=max(rowh,h+12)
    cv.crop((0,0,W,y+rowh+14)).convert('RGB').save('m_contact.png')
    import pickle;pickle.dump({n:c for n,c in out.items()},open('m_crops.pkl','wb'));print(len(out))
