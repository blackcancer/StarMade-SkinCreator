import java.io.File;
import java.nio.file.Files;
import java.util.Set;
import java.util.HashSet;
import org.lwjgl.opengl.*;
import org.schema.common.util.image.ImageUtil;
import org.schema.game.client.view.GameResourceLoader;
import org.schema.game.common.data.player.PlayerSkin;
import org.schema.game.common.updater.FileUtil;
import org.schema.schine.graphicsengine.core.Controller;

class GameSkin {
    public static void main(String[] args) throws Exception {
        File skin = new File(args[0]);
        File dir = Files.createTempDirectory(new File(".").toPath(),"textures-").toFile();
        System.out.println("Unpacked bytes: "+FileUtil.getExtractedFilesSize(skin));
        FileUtil.extract(skin,dir.getAbsolutePath()+File.separator);
        var names = Set.of("skin_main_diff.png","skin_main_em.png","skin_helmet_diff.png","skin_helmet_em.png");
        if (!Set.of(dir.list()).equals(names)) throw new AssertionError("Unexpected skin entries");
        for (String name : names) {
            var file = new File(dir,name);
            var info = ImageUtil.analyzeImage(file);
            if (!info.isImage() || info.isTruncated() || !info.isPowerOfTwo()) throw new AssertionError(name);
            System.out.println(name+" OK");
        }
        PlayerSkin.createSkinFile(new File("native.smskin"),new File(dir,"skin_main_diff.png").getAbsolutePath(),
            new File(dir,"skin_main_em.png").getAbsolutePath(),new File(dir,"skin_helmet_diff.png").getAbsolutePath(),
            new File(dir,"skin_helmet_em.png").getAbsolutePath());
        Display.setDisplayMode(new DisplayMode(320,240));
        Display.create();
        try {
            Controller.initResLoader(new GameResourceLoader());
            var loaded = PlayerSkin.create(dir,"SkinCreatorTest");
            var ids = new HashSet<Integer>();
            for(String field : new String[]{"mainTexId","mainEMId","helmetTexId","helmetEMId"}){
                var member=PlayerSkin.class.getDeclaredField(field);
                member.setAccessible(true);
                int id=member.getInt(loaded);
                if(!GL11.glIsTexture(id)||!ids.add(id))throw new AssertionError(field+" "+id);
                GL11.glBindTexture(GL11.GL_TEXTURE_2D,id);
                int size=field.startsWith("main")?256:128;
                for(int dim:new int[]{GL11.GL_TEXTURE_WIDTH,GL11.GL_TEXTURE_HEIGHT})
                    if(GL11.glGetTexLevelParameteri(GL11.GL_TEXTURE_2D,0,dim)!=size)throw new AssertionError(field);
                System.out.println(field+" GL "+id+" "+size+"x"+size);
            }
        }finally{Display.destroy();}
    }
}
