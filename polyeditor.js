const CURSOR_TOOL = 0, DELETE_TOOL = 1, ADD_TOOL = 2;
const MOVE_TOOL = 3, ROTATE_TOOL = 4, SCALE_TOOL = 5;
const SELECT_TOOL = 6;

const polyeditor = {
  radius: 25,
  tool: CURSOR_TOOL,
  applyTool: (canvas,tx,ty)=>{
    
    // adjust mouse radius
    if (polyeditor.tool == CURSOR_TOOL || polyeditor.tool == DELETE_TOOL || polyeditor.tool == SELECT_TOOL)
    {
      if (keyIsDown(CONTROL) && !mouseIsPressed)
      {
        polyeditor.radius -= mouseY-pmouseY;
        polyeditor.radius = max(3,min(polyeditor.radius,500))
      }
    }
    
    if (mouseIsPressed)
    {
      for (var p in polyscene.current())
      {
        var polygon = polyscene.current()[p];
        
        for (var i in polygon.points)
        {
          var point = polygon.points[i];
          
          // on first mouse down, unselect all points
          // when using move tool
          if (polyeditor.tool == CURSOR_TOOL)
          {
            if (!mouseWasPressed && !keyIsDown(SHIFT))
              point.selected = false;

            // also we do not need to constantly
            // check if the point is within the tool
            // instead we move all selected
            if (point.selected)
            {
              point.x += mouseX-pmouseX;
              point.y += mouseY-pmouseY;
              
              // little safe-guard to keep everything on-screen
              point.x = max(10,min(point.x,canvas.width-10))
              point.y = max(10,min(point.y,canvas.height-10))
            }
          }
          
          // check if we are in tool's radius
          if (dist(tx,ty,point.x,point.y) <= polyeditor.radius)
          {
            // in this block, apply the tool
            if (polyeditor.tool == CURSOR_TOOL)
            {
              if (!mouseWasPressed)
                point.selected = !point.selected;
            } else  if (polyeditor.tool == SELECT_TOOL)
            {
              point.selected = true;
            } 
            else if (polyeditor.tool == DELETE_TOOL)
            {
              if (polygon.points.length > 2)
                polygon.points.splice(i,1);
              else
                polyscene.current().splice(p,1);
            }
            
          } // if within tool radius
        } // for each point
      } // for each polygon
    } // if mousePressed
    
    // post rendering
        
    if (polyeditor.tool == ADD_TOOL && keyIsDown(SHIFT))
    {
      var edges = [];
      
      // for now treat first poly as selected obj
      for (var polygon of polyscene.current())
      {
        var L = polygon.points.length;
        for (var i=0; i<L; i++)
        {
          edges.push(
            {
              A: polygon.points[i],
              B: polygon.points[(i+1)%L],
              Ai: i,
              Bi: (i+1)%L,
              poly: polygon
            }
          )
        }
      }
      
      function nearest(edge, x, y, buf)
      {
        buf = buf || 0;
        var A = createVector(edge.A.x, edge.A.y);
        var AtoB = createVector(edge.B.x-edge.A.x, edge.B.y-edge.A.y);
        var AtoM = createVector(tx-edge.A.x, ty-edge.A.y);
        var dotProd = AtoM.dot(AtoB);
        var factor = dotProd/AtoB.mag()/AtoB.mag();
        factor = max(buf,min(factor,1-buf));
        AtoB.mult(factor);
        A.add(AtoB);
        return A;
      }
      
      let s = (E)=>{
        
        var p = nearest(E, tx, ty);
        
        return dist(
        (p.x),
        (p.y),
        tx,ty)
      }
      edges.sort((a,b)=>s(a)-s(b));
      
      if (edges.length > 0)
      {
        A = nearest(edges[0], tx, ty, 0.1)

        canvas.stroke(0);
        canvas.strokeWeight(1);

        // potential new vertex
        canvas.fill(0); canvas.noStroke();
        canvas.circle(A.x,A.y,3);

        // line to vertex
        canvas.stroke(0); canvas.strokeWeight(1);
        canvas.line(A.x,A.y,tx,ty);

        var polygon = edges[0].poly;

        if (mouseIsPressed && !mouseWasPressed)
        {
          polygon.points = insert(polygon.points, edges[0].Ai+1, {x:A.x,y:A.y})
        }
      }
    }
    else if (polyeditor.tool == ADD_TOOL && !keyIsDown(SHIFT))
    {
      var c = polygui.colorSelector.getRGBA();
      
      canvas.stroke(0); canvas.strokeWeight(1);
      canvas.fill(c);
      canvas.rect(tx-20,ty-20,40,40);
      
      if (mouseIsPressed && !mouseWasPressed)
      {
        
        // create new rectangle shape
        polyscene.current().push(
          {
            points: [
              {x:tx-20,y:ty-20},
              {x:tx+20,y:ty-20},
              {x:tx+20,y:ty+20},
              {x:tx-20,y:ty+20},
            ],
            color: c
          }
        )
      }
    }
    
    if (polyeditor.tool == MOVE_TOOL)
    {
      for (var p of polyscene.getSelected())
      {
        p.x += mouseX-pmouseX;
        p.y += mouseY-pmouseY;
      }
      
      if (mouseIsPressed)
        polygui.setTool(CURSOR_TOOL)
    }
    if (polyeditor.tool == ROTATE_TOOL)
    {
      var midpoint = createVector(0,0);
      for (var p of polyscene.getSelected())
      {
        midpoint.x += p.x;
        midpoint.y += p.y;
      }
      midpoint.mult(1/polyscene.getSelected().length);
      
      var pmouseToMid = createVector(
          pmouseX-midpoint.x,
          pmouseY-midpoint.y
        );

      var mouseToMid = createVector(
        mouseX-midpoint.x,
        mouseY-midpoint.y
      );
      
      // TODO: calculate rotations
      // using (p)mouseToMid to determine target
      // angle delta
      var angleDelta = (mouseX - pmouseX) / 100;
      
      // then for each point rotate about midpoint
      // using that delta
      // use the expanded matrix formula
      
      for (var p of polyscene.getSelected())
      {
        var relX = p.x - midpoint.x;
        var relY = p.y - midpoint.y;
        
        var rotX = cos(angleDelta)*relX - sin(angleDelta)*relY;
        var rotY = sin(angleDelta)*relX + cos(angleDelta)*relY;
        
        p.x = rotX + midpoint.x;
        p.y = rotY + midpoint.y;
      }
      
      if (mouseIsPressed)
        polygui.setTool(CURSOR_TOOL)
    }
    if (polyeditor.tool == SCALE_TOOL)
    {
      var midpoint = createVector(0,0);
      for (var p of polyscene.getSelected())
      {
        midpoint.x += p.x;
        midpoint.y += p.y;
      }
      midpoint.mult(1/polyscene.getSelected().length);
      
      for (var p of polyscene.getSelected())
      {
        var expanding = createVector(
          p.x-midpoint.x,
          p.y-midpoint.y
        );
        expanding.normalize();
        
        var pmouseToMid = createVector(
          pmouseX-midpoint.x,
          pmouseY-midpoint.y
        );
        
        var mouseToMid = createVector(
          mouseX-midpoint.x,
          mouseY-midpoint.y
        );
        
        var mdelta = mouseToMid.mag() - pmouseToMid.mag()
        
        p.x += expanding.x*(mdelta);
        p.y += expanding.y*(mdelta);
      }
      
      if (mouseIsPressed)
        polygui.setTool(CURSOR_TOOL)
    }
    
    if (polyeditor.tool == CURSOR_TOOL || polyeditor.tool == DELETE_TOOL || polyeditor.tool == SELECT_TOOL)
    {
      // mouse area
      canvas.noStroke(); canvas.fill(0,0,0,100);
      canvas.circle(tx,ty,2*polyeditor.radius);
    }
    
  } // "applyTool" stage
}