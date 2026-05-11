const EDIT_MODE = 0, OBJ_MODE = 1, WIRE_MODE = 2;

var mouseWasPressed;

// Button target shortcut(s):
function targetMode(mode)
{
  return ()=>{polygui.mode = mode;};
}
function targetTool(tool)
{
  return ()=>{polyeditor.tool = tool;}
}
function targetSetFrame(index)
{
  return ()=>{polyscene.index=index-1;}
}
function targetDeleteFrame()
{
  var count = polygui.frames.buttons.length;
  
  if (count == 1) return;
  
  polygui.frames.buttons.splice(count-1,1);
  count--;
  
  var index = polyscene.index;
  polyscene.frames.splice(index,1);
  
  if (polyscene.index >= count)
    polyscene.gotoFrame(count-1);
  
}
function targetDuplicateFrame()
{
  var count = polygui.frames.buttons.length;
  
  polygui.frames.addButton(new Button(count+1, targetSetFrame(count+1)));
    
  // duplicate polyscene and insert at index
  polyscene.frames = insert(polyscene.frames, polyscene.index+1, polyscene.cloneFrame(polyscene.current()))
  
  // go to duplicated frame
  polyscene.gotoFrame(polyscene.index+1);
  
}
function targetNone(){return targetNone;}
//end Button target shortcut(s)

class RadioGroup {
  
  setSelected(btn)
  {
    // unselect previous button (if it still exists)
    if (this.selectedBtn)
      this.selectedBtn.selected = false;
    
    btn.selected = true;
    this.selectedBtn = btn;
  }
  
  repositionButtons()
  {
    var buttons = this.buttons;
    var maxW = buttons[0].getWidth();
    
    if (this.mode == "VERTICAL")
    {
      for (var i in buttons)
        if (buttons[i].getWidth() > maxW) 
          maxW = buttons[i].getWidth();
      
      buttons[0].w = maxW;
      for (var i=1; i<buttons.length; i++)
      {
        if (i % this.dim == 0)
        {
          buttons[i].x = buttons[i-1].x + buttons[i-1].getWidth();
          buttons[i].y = this.y;
        }
        else
        {
          buttons[i].x = buttons[i-1].x;
          buttons[i].y = buttons[i-1].y + buttons[i-1].getHeight();
        }
        
        buttons[i].w = maxW;
      }
      
   
      
    } else if (this.mode == "HORIZONTAL")
    {
      
      // fixed width is not entirely necessary
      // for horizontal groups, but it looks better
      // when forming rows
      
      for (var i in buttons)
        if (buttons[i].getWidth() > maxW) 
          maxW = buttons[i].getWidth();
      
      buttons[0].w = maxW;
      
      for (var i=1; i<buttons.length; i++)
      {
        if (i % this.dim == 0)
        {
          buttons[i].x = this.x;
          buttons[i].y = buttons[i-1].y + buttons[i-1].getHeight();
        }
        else
        {
          buttons[i].x = buttons[i-1].x + buttons[i-1].getWidth();
          buttons[i].y = buttons[i-1].y;
        }
        
        buttons[i].w = maxW;
      }
    }
  }
  
  constructor(x,y,mode,buttons,dim)
  {
    this.x = x;
    this.y = y;
    this.dim = dim;
    
    buttons[0].x = this.x;
    buttons[0].y = this.y;
    this.setSelected(buttons[0]);
    this.mode = mode;
    this.buttons = buttons;
    
    this.repositionButtons();
    
  }
  
  addButton(btn)
  {
    this.buttons.push(btn);
    this.repositionButtons();
  }
  
  draw()
  {
    for (var btn of this.buttons)
    {
      btn.draw();
      
      if (mouseIsPressed && !mouseWasPressed)
      {
        if (btn.getHover() && !btn.selected)
        {
          this.setSelected(btn)
        }
      }
    }
  }
}
  
class ColorSelector {
  
  getRGBA()
  {
    colorMode(HSL);
    var c = color(this.hue, this.sat, this.lum);
    colorMode(RGB);
    return [red(c), green(c), blue(c), 255];
  }
  
  setRGB(r,g,b)
  {
    push();
    colorMode(RGB);
    var c = color(r,g,b);
    colorMode(HSL);
    this.hue = hue(c);
    this.sat = saturation(c);
    this.lum = lightness(c);
    pop();
    
    // make changes visible in widget
    this.createColorGraphics();
  }
  
  // the color wheel requires a lot of draw
  // calls and never changes, so we will do it
  // once and save the result
  createColorGraphics()
  {    
    var iR = 25, oR = 45;
    var cx = 50, cy = 50;
    
    this.colors.colorMode(HSL);
    for (var a=0; a<6.3; a+=0.01)
    {
      this.colors.stroke(a/6.218 * 360, 100, 50);
      this.colors.line(
        cx + iR*cos(a), cy+iR*sin(a),
        cx + oR*cos(a), cy+oR*sin(a)
      );
    }
    
    this.colors.fill(this.hue,this.sat,this.lum); 
    this.colors.stroke(0);
    this.colors.circle(50, 50, 2*iR*0.7);
    
    for (var x=5; x<95; x++)
    {
      var i = 10*(x-5)/9;
      
      this.colors.stroke(this.hue, i, this.lum);
      this.colors.line(x,110,x,120);
      
      this.colors.stroke(this.hue, this.sat, i);
      this.colors.line(x,135,x,145);
    }
    
    
    // apply color to selected objects
    
    for (var polygon of polyscene.current())
    {
      for (var point of polygon.points)
      {
        if (point.selected)
          polygon.color = this.getRGBA();
      }
    }
    
  }
  
  constructor(x,y)
  {
    this.colors = createGraphics(100,150);
    
    this.x = x; this.y = y;
    
    this.hue = 0;
    this.sat = 100;
    this.lum = 50;
    
    this.createColorGraphics();
  }
  
  
  draw()
  {
    // hue selector
    fill(170); stroke(0); strokeWeight(1);
    circle(this.x+50, this.y+50, 100);
    
    var iR = 25, oR = 45;
    var cx = this.x+50, cy = this.y+50;
    
    // saturation selector
    fill(170); stroke(0); strokeWeight(1);
    rect(this.x, this.y + 105, 100, 20);
    
    // brightness selector
    fill(170); stroke(0); strokeWeight(1);
    rect(this.x, this.y + 130, 100, 20);
    
    // colors
    image(this.colors, this.x, this.y);
    
    // selection line
    var a = this.hue * PI/180;
    stroke(0);
    line(cx + iR*cos(a), cy+iR*sin(a),
        cx + oR*cos(a), cy+oR*sin(a))
    // selection circle
    fill(255);
    var mR = (iR+oR)/2;
    circle(cx + mR*cos(a), cy+mR*sin(a), 10)
    
    // saturation selector indicator
    var sLevel = 5 + this.sat*0.9;
    line(this.x + sLevel,this.y + 105,
         this.x + sLevel,this.y + 125);
    fill(255);
    circle(this.x + sLevel, this.y + 115, 10)
    
    // brightness selector indicator
    var bLevel = 5 + this.lum*0.9;
    line(this.x + bLevel,this.y + 130,
         this.x + bLevel,this.y + 150);
    fill(255);
    circle(this.x + bLevel, this.y + 140, 10)
    
    // mouse color wheel
    var mouseDist = dist(mouseX,mouseY,cx,cy);
    if (mouseDist < 0.7*iR && mouseIsPressed)
    {
      this.createColorGraphics();
    }
    if (mouseDist > iR && mouseDist < oR && mouseIsPressed)
    {
      this.hue = (360 + atan2(mouseY-cy,mouseX-cx) * 180/PI)%360;
      this.createColorGraphics();
    }
    
    // mouse saturation
    if (mouseY > this.y + 105 && mouseY < this.y + 125)
    {
      if (mouseX > this.x + 5 && mouseX < this.x + 95)
      {
        if (mouseIsPressed)
        {
          var v = (mouseX-this.x-5)*10/9;
          this.sat = v;
          this.createColorGraphics();
        }
      }
    }
    
    // mouse lightness
    if (mouseY > this.y + 135 && mouseY < this.y + 145)
    {
      if (mouseX > this.x + 5 && mouseX < this.x + 95)
      {
        if (mouseIsPressed)
        {
          var v = (mouseX-this.x-5)*10/9;
          this.lum = v;
          this.createColorGraphics();
        }
      }
    }
    
  }
}

class Button {
  constructor(label, target, x, y)
  {
    this.label = label;
    this.x = x;
    this.y = y;
    
    // we may want to override the automatic width
    this.w = undefined;
    
    this.target = target;
  }
  
  getWidth(){ return this.w || (textWidth(this.label)+8); }
  getHeight(){ return 20; }
  getHover()
  {
    if (mouseX < this.x) return false;
    if (mouseX > this.x+this.getWidth()) return false;
    if (mouseY < this.y) return false;
    if (mouseY > this.y+this.getHeight()) return false;
    
    return true;
  }

  draw()
  {
    var h = this.getHeight();
    var w = this.getWidth();

    const down = this.getHover() && mouseIsPressed;

    if (this.selected) fill(50);
    else if (down) fill(200);
    else if (this.getHover()) fill(170);
    else fill(150); 
    stroke(this.selected ? 255 : 0); strokeWeight(1);
    rect(this.x,this.y+down,w-(this.selected?1:0),h-(this.selected?1:0)-down);

    if (this.selected)
    {
      fill(255); 
      stroke(255,255,255,100); 
      strokeWeight(1);
    }
    else
      {fill(0); stroke(0,0,0,100); strokeWeight(1);}
    textSize(h-8);
    textAlign(LEFT, TOP);
    text(this.label, this.x+4, this.y+4+down);
    
    if (!this.selected && !down)
    {
      var accentY = this.y+this.getHeight()-3;
      fill(0,0,0,100); noStroke();
      rect(this.x,
           accentY,
           this.getWidth(),
           3);
    }
    
    if (!mouseWasPressed && this.getHover() && mouseIsPressed)
    {
      // call target fn
      this.target();
    }    
  }
}
  
class Canvas {
  constructor(x, y, w, h)
  {
    this.x = x; this.y = y;
    this.w = w; this.h = h;
    
    this.graphics = createGraphics(w,h);
  }

  getHover()
  {
    if (mouseX < this.x) return false;
    if (mouseX > this.x+this.w) return false;
    if (mouseY < this.y) return false;
    if (mouseY > this.y+this.h) return false;
    
    return true;
  }
  
  draw()
  {    
    this.graphics.fill(255);
    this.graphics.noStroke();
    this.graphics.rect(0,0,this.w,this.h);
    
    var s =  3;

    if (onionSkin)
    {
      for (var polygon of polyscene.previous())
      {
        this.graphics.noStroke();
        this.graphics.fill(polygon.color);
        
        // draw fill shape
        if (polygui.mode != WIRE_MODE)
        {
          this.graphics.beginShape();
          loadVertices(this.graphics, polygon.points);
          this.graphics.endShape(CLOSE);
        }
      }

      this.graphics.fill(255, 200);
      this.graphics.noStroke();
      this.graphics.rect(0,0,this.w,this.h);
    }
    
    for (var polygon of polyscene.current())
    {
      this.graphics.noStroke();
      this.graphics.fill(polygon.color);
      
      // draw fill shape
      if (polygui.mode != WIRE_MODE)
      {
        this.graphics.beginShape();
        loadVertices(this.graphics, polygon.points);
        this.graphics.endShape(CLOSE);
      }
      
      if (polygui.mode == EDIT_MODE || polygui.mode == WIRE_MODE)
      {
        // draw wireframe
        this.graphics.strokeWeight(1);
        this.graphics.beginShape();
        this.graphics.stroke(0);
        this.graphics.noFill();
        loadVertices(this.graphics,polygon.points);
        this.graphics.endShape(CLOSE);

        // draw vertices
        this.graphics.stroke(0); 
        this.graphics.strokeWeight(3); 
        this.graphics.noFill();
        this.graphics.beginShape(POINTS);
        loadVertices(this.graphics, polygon.points, true);
        this.graphics.endShape(CLOSE);
      }
    }
        
    if (this.getHover() && (polygui.mode == EDIT_MODE || polygui.mode == WIRE_MODE)) 
      polyeditor.applyTool(this.graphics, mouseX-this.x, mouseY-this.y);
    
    // canvas content
    image(this.graphics, this.x, this.y);
    
    // canvas border
    stroke(0); strokeWeight(1); noFill();
    rect(this.x,this.y,this.w,this.h);
    
  }
}


const polygui = {
  
  mode: EDIT_MODE,
  
  gui: [],
  
  setTool: (tool)=>{
    // select the radio button
    polygui.toolSelect.setSelected(
      polygui.toolSelect.buttons[tool]
    );
    
    // and invoke it (simulate click)
    polygui.toolSelect.buttons[tool].target();
  },
  
  add: (guiItem)=>{
    polygui.gui.push(guiItem)
  },
  
  draw: ()=>{
    for (var elem of polygui.gui)
    {
      elem.draw();
    }    
    mouseWasPressed = mouseIsPressed;
  }
  
}